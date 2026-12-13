import { canonicalStringify, hashCanonical } from '../kernel/index.js';
import { minConfidence, type ConfidenceLevel, type ThemeDomain } from '../types/index.js';
import type {
  DestinyGraph,
  GraphEdge,
  GraphNode,
  GraphPredicate,
  GraphQueryResult,
  RagFeatureSignature,
} from './types.js';

export function sortNodesCanonically(nodes: readonly GraphNode[]): readonly GraphNode[] {
  return [...nodes].sort((a, b) => (a.nodeId < b.nodeId ? -1 : a.nodeId > b.nodeId ? 1 : 0));
}

export function sortEdgesCanonically(edges: readonly GraphEdge[]): readonly GraphEdge[] {
  return [...edges].sort((a, b) => (a.edgeId < b.edgeId ? -1 : a.edgeId > b.edgeId ? 1 : 0));
}

/** Builds deterministic RagFeatureSignature with sorted deduplicated tokens */
export function buildRagFeatureSignature(params: {
  readonly activeSystems: DestinyGraph['activeSystems'];
  readonly discreteTokens: readonly string[];
  readonly themeVector: Readonly<Record<ThemeDomain, number>>;
}): RagFeatureSignature {
  const sortedSystems = [...new Set(params.activeSystems)].sort();
  const sortedTokens = [...new Set(params.discreteTokens)].sort();
  const base = {
    schemaVersion: '1.0' as const,
    activeSystems: sortedSystems,
    discreteTokens: sortedTokens,
    themeVector: params.themeVector,
  };
  return {
    ...base,
    signatureHash: hashCanonical(base),
  };
}

/**
 * Computes deterministic, 100% isomorphic SHA-256 `graphHash` over canonical graph state.
 * Identical across Browser Web Worker, Edge Runtime, and Node.js.
 */
export function computeDestinyGraphHash(
  graphWithoutHash: Omit<DestinyGraph, 'graphHash' | 'query'>,
): string {
  const hashPayload = {
    schemaVersion: graphWithoutHash.schemaVersion,
    mode: graphWithoutHash.mode,
    profileId: graphWithoutHash.profileId,
    profileVersion: graphWithoutHash.profileVersion,
    questionDomain: graphWithoutHash.questionDomain ?? null,
    activeSystems: [...graphWithoutHash.activeSystems].sort(),
    timeAnchor: {
      utcEpochMs: graphWithoutHash.timeContext.utcEpochMs,
      policy: graphWithoutHash.timeContext.policy,
      pillars: graphWithoutHash.timeContext.pillars,
      trueSolarApplied: graphWithoutHash.timeContext.trueSolarAudit.applied,
    },
    nodes: sortNodesCanonically(graphWithoutHash.nodes),
    edges: sortEdgesCanonically(graphWithoutHash.edges),
    themeWeights: graphWithoutHash.themeWeights,
    observabilityLimitations: graphWithoutHash.observabilityLimitations,
    overlayHitTrace: graphWithoutHash.overlayHitTrace,
    ...(graphWithoutHash.overlayBindings
      ? { overlayBindings: graphWithoutHash.overlayBindings }
      : {}),
    ragSignatureHash: graphWithoutHash.ragSignature.signatureHash,
  };
  return hashCanonical(hashPayload);
}

/** Rebind after deserialization or overlays; methods never enter canonical JSON. */
export function bindGraphQuery(data: Omit<DestinyGraph, 'query'>): DestinyGraph {
  const graph = { ...data } as DestinyGraph;
  Object.defineProperty(graph, 'query', {
    enumerable: false,
    value: (predicate: GraphPredicate) => evaluateGraphPredicate(graph, predicate),
  });
  return Object.freeze(graph);
}

/** Serializes DestinyGraph into deterministic sorted-key Canonical JSON */
export function serializeDestinyGraph(graph: DestinyGraph): string {
  return canonicalStringify({
    schemaVersion: graph.schemaVersion,
    graphHash: graph.graphHash,
    mode: graph.mode,
    profileId: graph.profileId,
    profileVersion: graph.profileVersion,
    questionDomain: graph.questionDomain ?? null,
    activeSystems: graph.activeSystems,
    timeContext: graph.timeContext,
    nodes: graph.nodes,
    edges: graph.edges,
    themeWeights: graph.themeWeights,
    observabilityLimitations: graph.observabilityLimitations,
    deductionLedger: graph.deductionLedger,
    overlayHitTrace: graph.overlayHitTrace,
    ...(graph.overlayBindings ? { overlayBindings: graph.overlayBindings } : {}),
    ragSignature: graph.ragSignature,
  });
}

/** Deterministic read-only predicate evaluator for L5 AI Claim Verifier */
export function evaluateGraphPredicate(
  graph: DestinyGraph,
  predicate: GraphPredicate,
): GraphQueryResult {
  if (predicate.kind === 'not') return evaluateNegativePredicate(graph, predicate);
  if (predicate.kind === 'all' || predicate.kind === 'any')
    return evaluateCompositePredicate(graph, predicate);
  if (predicate.kind === 'has_node') {
    const hit = graph.nodes.find((n) => n.nodeId === predicate.nodeId);
    return {
      matched: Boolean(hit),
      matchedNodeIds: hit ? [hit.nodeId] : [],
      matchedEdgeIds: [],
      effectiveConfidence: hit ? hit.confidence : null,
    };
  }

  if (predicate.kind === 'node_field_equals') {
    return evaluateFieldPredicate(graph, predicate);
  }

  return evaluateEdgePredicate(graph, predicate);
}

function evaluateFieldPredicate(
  graph: DestinyGraph,
  predicate: Extract<GraphPredicate, { kind: 'node_field_equals' }>,
): GraphQueryResult {
  const hit = graph.nodes.find((n) => n.nodeId === predicate.nodeId);
  const matches = Boolean(
    hit && readPayloadPath(hit.payload, predicate.field) === predicate.expected,
  );
  return {
    matched: matches,
    matchedNodeIds: matches && hit ? [hit.nodeId] : [],
    matchedEdgeIds: [],
    effectiveConfidence: matches && hit ? hit.confidence : null,
  };
}

function evaluateNegativePredicate(
  graph: DestinyGraph,
  predicate: Extract<GraphPredicate, { kind: 'not' }>,
): GraphQueryResult {
  const evidence = predicate.evidenceNodeIds.map((id) => graph.nodes.find((n) => n.nodeId === id));
  const complete =
    evidence.length > 0 &&
    evidence.every((node) => node !== undefined) &&
    predicateFieldsAvailable(graph, predicate.predicate);
  const matched = complete && !evaluateGraphPredicate(graph, predicate.predicate).matched;
  const nodes = matched ? evidence.filter((node) => node !== undefined) : [];
  return {
    matched,
    matchedNodeIds: nodes.map((node) => node.nodeId),
    matchedEdgeIds: [],
    effectiveConfidence: nodes.length
      ? minConfidence(...nodes.map((node) => node.confidence))
      : null,
  };
}

function predicateFieldsAvailable(graph: DestinyGraph, predicate: GraphPredicate): boolean {
  if (predicate.kind === 'all' || predicate.kind === 'any')
    return (
      predicate.predicates.length > 0 &&
      predicate.predicates.every((part) => predicateFieldsAvailable(graph, part))
    );
  if (predicate.kind === 'not') return predicateFieldsAvailable(graph, predicate.predicate);
  if (predicate.kind !== 'node_field_equals') return true;
  const node = graph.nodes.find((entry) => entry.nodeId === predicate.nodeId);
  const value = readPayloadPath(node?.payload, predicate.field);
  return (
    typeof value === typeof predicate.expected &&
    (typeof value !== 'number' || Number.isFinite(value))
  );
}

function evaluateEdgePredicate(
  graph: DestinyGraph,
  predicate: Extract<GraphPredicate, { kind: 'has_edge' }>,
): GraphQueryResult {
  const matchingEdges = graph.edges.filter((e) => {
    if (e.relationType !== predicate.relationType) {
      return false;
    }
    if (predicate.state !== undefined && e.state !== predicate.state) {
      return false;
    }
    if (
      predicate.participantNodeId !== undefined &&
      !e.participantNodeIds.includes(predicate.participantNodeId)
    ) {
      return false;
    }
    return edgeEndpointsMatch(e, predicate);
  });

  const confs: ConfidenceLevel[] = matchingEdges.map((e) => e.confidence);
  return {
    matched: matchingEdges.length > 0,
    matchedNodeIds: [],
    matchedEdgeIds: matchingEdges.map((e) => e.edgeId),
    effectiveConfidence: confs.length > 0 ? minConfidence(...confs) : null,
  };
}

function evaluateCompositePredicate(
  graph: DestinyGraph,
  predicate: Extract<GraphPredicate, { kind: 'all' | 'any' }>,
): GraphQueryResult {
  const results = predicate.predicates.map((p) => evaluateGraphPredicate(graph, p));
  const matched =
    results.length > 0 &&
    (predicate.kind === 'all' ? results.every((r) => r.matched) : results.some((r) => r.matched));
  const hits = matched ? results.filter((r) => r.matched) : [];
  const confidences = hits.flatMap((r) => (r.effectiveConfidence ? [r.effectiveConfidence] : []));
  return {
    matched,
    matchedNodeIds: [...new Set(hits.flatMap((r) => r.matchedNodeIds))],
    matchedEdgeIds: [...new Set(hits.flatMap((r) => r.matchedEdgeIds))],
    effectiveConfidence: confidences.length ? minConfidence(...confidences) : null,
  };
}

function edgeEndpointsMatch(
  edge: GraphEdge,
  predicate: Extract<GraphPredicate, { kind: 'has_edge' }>,
): boolean {
  return (
    (predicate.sourceNodeId === undefined || edge.sourceNodeId === predicate.sourceNodeId) &&
    (predicate.targetNodeId === undefined || edge.targetNodeId === predicate.targetNodeId) &&
    Object.entries(predicate.metadata ?? {}).every(([key, value]) => edge.metadata[key] === value)
  );
}

export function readPayloadPath(payload: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((current, key) => {
    if (!current || typeof current !== 'object' || !Object.hasOwn(current, key)) return undefined;
    return (current as Record<string, unknown>)[key];
  }, payload);
}

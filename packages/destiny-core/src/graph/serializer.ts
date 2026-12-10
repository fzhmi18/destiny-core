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
export function computeDestinyGraphHash(graphWithoutHash: Omit<DestinyGraph, 'graphHash'>): string {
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
    ragSignatureHash: graphWithoutHash.ragSignature.signatureHash,
  };
  return hashCanonical(hashPayload);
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
    ragSignature: graph.ragSignature,
  });
}

/** Deterministic read-only predicate evaluator for L5 AI Claim Verifier */
export function evaluateGraphPredicate(
  graph: DestinyGraph,
  predicate: GraphPredicate,
): GraphQueryResult {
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
    const hit = graph.nodes.find((n) => n.nodeId === predicate.nodeId);
    const matches = Boolean(hit && hit.payload[predicate.field] === predicate.expected);
    return {
      matched: matches,
      matchedNodeIds: matches && hit ? [hit.nodeId] : [],
      matchedEdgeIds: [],
      effectiveConfidence: matches && hit ? hit.confidence : null,
    };
  }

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
    return true;
  });

  const confs: ConfidenceLevel[] = matchingEdges.map((e) => e.confidence);
  return {
    matched: matchingEdges.length > 0,
    matchedNodeIds: [],
    matchedEdgeIds: matchingEdges.map((e) => e.edgeId),
    effectiveConfidence: confs.length > 0 ? minConfidence(...confs) : null,
  };
}

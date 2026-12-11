import type {
  OverlayActionAst,
  OverlayConditionAst,
  RuleOverlay,
  ThemeDomain,
} from '../types/index.js';
import {
  buildRagFeatureSignature,
  computeDestinyGraphHash,
  bindGraphQuery,
  sortEdgesCanonically,
  sortNodesCanonically,
} from './serializer.js';
import type { DestinyGraph, GraphEdge, GraphNode, OverlayHitRecord } from './types.js';

function matchEdgeCondition(
  edges: readonly GraphEdge[],
  cond: Extract<OverlayConditionAst, { readonly op: 'edge_matches' }>,
): boolean {
  return edges.some((e) => {
    if (e.relationType !== cond.relationType) {
      return false;
    }
    if (cond.state !== undefined && e.state !== cond.state) {
      return false;
    }
    if (cond.sourceNodeId !== undefined && e.sourceNodeId !== cond.sourceNodeId) {
      return false;
    }
    if (cond.targetNodeId !== undefined && e.targetNodeId !== cond.targetNodeId) {
      return false;
    }
    return true;
  });
}

/** Safe, eval-free recursive evaluator for private lineage OverlayConditionAst */
export function evaluateOverlayCondition(
  cond: OverlayConditionAst,
  nodesById: ReadonlyMap<string, GraphNode>,
  edges: readonly GraphEdge[],
): boolean {
  switch (cond.op) {
    case 'node_exists':
      for (const n of nodesById.values()) {
        const prefixOk = cond.nodeIdPrefix === undefined || n.nodeId.startsWith(cond.nodeIdPrefix);
        if (n.kind === cond.nodeKind && prefixOk) {
          return true;
        }
      }
      return false;
    case 'node_payload_eq': {
      const target = nodesById.get(cond.nodeId);
      return Boolean(target && target.payload[cond.field] === cond.value);
    }
    case 'edge_matches':
      return matchEdgeCondition(edges, cond);
    case 'and':
      return cond.items.every((item) => evaluateOverlayCondition(item, nodesById, edges));
    case 'or':
      return cond.items.some((item) => evaluateOverlayCondition(item, nodesById, edges));
    case 'not':
      return !evaluateOverlayCondition(cond.item, nodesById, edges);
  }
}

function applySingleOverlayAction(
  action: OverlayActionAst,
  ruleId: string,
  overlayId: string,
  mode: DestinyGraph['mode'],
  state: {
    nodesById: Map<string, GraphNode>;
    edgesById: Map<string, GraphEdge>;
    themeWeights: Record<ThemeDomain, number>;
    tokens: string[];
  },
): string | null {
  if (action.kind === 'emit_derived_node') {
    const newNode: GraphNode = {
      nodeId: action.nodeId,
      systemId: 'overlay',
      kind: action.nodeKind,
      confidence: action.confidence,
      dependsOn: [],
      themeTags: action.themeTags ?? [],
      payload: { ...action.payload, overlayId, customRuleId: ruleId },
      ruleRefs:
        mode === 'full'
          ? [
              {
                ruleId,
                canonSourceId: `overlay:${overlayId}`,
                sectionCode: 'private_overlay',
                schoolTag: overlayId,
              },
            ]
          : [],
      clauseKeys: [action.clauseKey],
    };
    state.nodesById.set(newNode.nodeId, newNode);
    state.tokens.push(`overlay:${overlayId}:${action.nodeId}`);
    return newNode.nodeId;
  }

  if (action.kind === 'override_edge_state') {
    const existing = state.edgesById.get(action.edgeId);
    if (!existing) {
      return null;
    }
    state.edgesById.set(action.edgeId, {
      ...existing,
      state: action.nextState,
      clauseKeys: [...existing.clauseKeys, action.reasonClauseKey],
    });
    return action.edgeId;
  }

  state.themeWeights[action.theme] = Number(
    ((state.themeWeights[action.theme] ?? 0) + action.delta).toFixed(6),
  );
  return `theme:${action.theme}`;
}

/**
 * Applies a declarative `RuleOverlay` onto an immutable `DestinyGraph`, returning
 * a new canonically sorted and re-hashed `DestinyGraph` with full `overlayHitTrace`.
 */
export function applyRuleOverlay(graph: DestinyGraph, overlay: RuleOverlay): DestinyGraph {
  const nodesById = new Map<string, GraphNode>(graph.nodes.map((n) => [n.nodeId, n]));
  const edgesById = new Map<string, GraphEdge>(graph.edges.map((e) => [e.edgeId, e]));
  const themeWeights: Record<ThemeDomain, number> = { ...graph.themeWeights };
  const tokens = [...graph.ragSignature.discreteTokens];
  const hitRecords: OverlayHitRecord[] = [...graph.overlayHitTrace];

  const activeSet = new Set(graph.activeSystems);
  const orderedRules = [...overlay.rules]
    .filter((r) => activeSet.has(r.targetSystem) || graph.activeSystems.length === 0)
    .sort((a, b) => b.priority - a.priority || a.customRuleId.localeCompare(b.customRuleId));

  for (const rule of orderedRules) {
    const currentEdges = Array.from(edgesById.values());
    if (!evaluateOverlayCondition(rule.when, nodesById, currentEdges)) {
      continue;
    }
    const affected: string[] = [];
    for (const act of rule.then) {
      const hitId = applySingleOverlayAction(
        act,
        rule.customRuleId,
        overlay.overlayId,
        graph.mode,
        {
          nodesById,
          edgesById,
          themeWeights,
          tokens,
        },
      );
      if (hitId) {
        affected.push(hitId);
      }
    }
    hitRecords.push({
      overlayId: overlay.overlayId,
      customRuleId: rule.customRuleId,
      affectedIds: affected,
    });
  }

  const nextNodes = sortNodesCanonically(Array.from(nodesById.values()));
  const nextEdges = sortEdgesCanonically(Array.from(edgesById.values()));
  const nextRag = buildRagFeatureSignature({
    activeSystems: graph.activeSystems,
    discreteTokens: tokens,
    themeVector: themeWeights,
  });

  const withoutHash: Omit<DestinyGraph, 'graphHash'> = {
    ...graph,
    nodes: nextNodes,
    edges: nextEdges,
    themeWeights,
    overlayHitTrace: hitRecords,
    ragSignature: nextRag,
  };

  return bindGraphQuery({
    ...withoutHash,
    graphHash: computeDestinyGraphHash(withoutHash),
  });
}

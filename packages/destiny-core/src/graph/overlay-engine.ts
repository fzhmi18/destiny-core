import { DestinyValidationError } from '../types/errors.js';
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
import { hashRuleOverlay, parseRuleOverlay } from './overlay-codec.js';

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
    if (state.nodesById.has(action.nodeId))
      throw new DestinyValidationError(
        'ERR_OVERLAY_CONFLICT',
        `Overlay conflict: node ${action.nodeId} already exists.`,
      );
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
      throw new DestinyValidationError(
        'ERR_OVERLAY_CONFLICT',
        `Overlay missing edge: ${action.edgeId}`,
      );
    }
    state.edgesById.set(action.edgeId, {
      ...existing,
      state: action.nextState,
      clauseKeys: [...existing.clauseKeys, action.reasonClauseKey],
    });
    return action.edgeId;
  }

  const previous = state.themeWeights[action.theme] ?? 0;
  state.themeWeights[action.theme] = Number(
    (action.kind === 'scale_theme_weight'
      ? previous * action.factor
      : previous + action.delta
    ).toFixed(6),
  );
  if (!Number.isFinite(state.themeWeights[action.theme]))
    throw new DestinyValidationError('ERR_INVALID_OVERLAY', 'Overlay weight overflow.');
  return `theme:${action.theme}`;
}

/**
 * Applies a declarative `RuleOverlay` onto an immutable `DestinyGraph`, returning
 * a new canonically sorted and re-hashed `DestinyGraph` with full `overlayHitTrace`.
 */
export function applyRuleOverlay(graph: DestinyGraph, overlay: RuleOverlay): DestinyGraph {
  overlay = parseRuleOverlay(overlay);
  checkOverlayBinding(graph, overlay);
  const nodesById = new Map<string, GraphNode>(graph.nodes.map((n) => [n.nodeId, n]));
  const edgesById = new Map<string, GraphEdge>(graph.edges.map((e) => [e.edgeId, e]));
  const themeWeights: Record<ThemeDomain, number> = { ...graph.themeWeights };
  const tokens = [...graph.ragSignature.discreteTokens];
  const hitRecords: OverlayHitRecord[] = [...graph.overlayHitTrace];

  const activeSet = new Set(graph.activeSystems);
  const orderedRules = [...overlay.rules]
    .filter((r) => activeSet.has(r.targetSystem) || graph.activeSystems.length === 0)
    .sort((a, b) => b.priority - a.priority || (a.customRuleId < b.customRuleId ? -1 : 1));

  const edgeWrites = new Set<string>();

  for (const rule of orderedRules) {
    const currentEdges = Array.from(edgesById.values());
    if (!evaluateOverlayCondition(rule.when, nodesById, currentEdges)) {
      continue;
    }
    const affected: string[] = [];
    for (const act of rule.then) {
      checkEdgeWrite(act, edgeWrites, graph);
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
    overlayBindings: [
      ...(graph.overlayBindings ?? []),
      {
        overlayId: overlay.overlayId,
        version: overlay.version,
        overlayHash: hashRuleOverlay(overlay),
        baseGraphHash: graph.graphHash,
        baseThemeWeights: graph.themeWeights,
      },
    ],
    ragSignature: nextRag,
  };

  return bindGraphQuery({
    ...withoutHash,
    graphHash: computeDestinyGraphHash(withoutHash),
  });
}

function checkOverlayBinding(graph: DestinyGraph, overlay: RuleOverlay): void {
  if (overlay.targetGraphHash && overlay.targetGraphHash !== graph.graphHash)
    throw new DestinyValidationError('ERR_OVERLAY_CONFLICT', 'Overlay graph binding mismatch.');
  if (graph.overlayBindings?.some((b) => b.overlayId === overlay.overlayId))
    throw new DestinyValidationError(
      'ERR_OVERLAY_CONFLICT',
      `Duplicate overlay: ${overlay.overlayId}`,
    );
}

function checkEdgeWrite(act: OverlayActionAst, edgeWrites: Set<string>, graph: DestinyGraph): void {
  if (act.kind === 'override_edge_state') {
    if (
      edgeWrites.has(act.edgeId) ||
      graph.overlayHitTrace.some((h) => h.affectedIds.includes(act.edgeId))
    )
      throw new DestinyValidationError(
        'ERR_OVERLAY_CONFLICT',
        `Overlay conflict: multiple writes to edge ${act.edgeId}`,
      );
    edgeWrites.add(act.edgeId);
  }
}

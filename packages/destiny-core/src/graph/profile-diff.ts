import { canonicalStringify, type CanonicalTimeInput } from '../kernel/index.js';
import type { AnyMetaphysicsPlugin } from '../plugin/index.js';
import {
  ALL_THEME_DOMAINS,
  type QuestionDomain,
  type RuleOverlay,
  type RuleProfile,
  type ThemeDomain,
} from '../types/index.js';
import { executeDestinyDag } from './dag-executor.js';
import type { DagExecutionMode, DestinyGraph, GraphDiff, GraphEdge, GraphNode } from './types.js';

function diffGraphNodes(
  leftNodes: readonly GraphNode[],
  rightNodes: readonly GraphNode[],
): Pick<GraphDiff, 'addedNodeIds' | 'removedNodeIds' | 'changedNodes'> {
  const leftMap = new Map(leftNodes.map((n) => [n.nodeId, n]));
  const rightMap = new Map(rightNodes.map((n) => [n.nodeId, n]));
  const addedNodeIds: string[] = [];
  const removedNodeIds: string[] = [];
  const changedNodes: Array<{
    readonly nodeId: string;
    readonly payloadChanged: boolean;
    readonly confidenceChanged: boolean;
  }> = [];

  for (const [id, rNode] of rightMap) {
    const lNode = leftMap.get(id);
    if (!lNode) {
      addedNodeIds.push(id);
      continue;
    }
    const payloadChanged = canonicalStringify(lNode.payload) !== canonicalStringify(rNode.payload);
    const confidenceChanged = lNode.confidence !== rNode.confidence;
    if (payloadChanged || confidenceChanged) {
      changedNodes.push({ nodeId: id, payloadChanged, confidenceChanged });
    }
  }
  for (const id of leftMap.keys()) {
    if (!rightMap.has(id)) {
      removedNodeIds.push(id);
    }
  }

  return {
    addedNodeIds: addedNodeIds.sort(),
    removedNodeIds: removedNodeIds.sort(),
    changedNodes: changedNodes.sort((a, b) => a.nodeId.localeCompare(b.nodeId)),
  };
}

function diffGraphEdges(
  leftEdges: readonly GraphEdge[],
  rightEdges: readonly GraphEdge[],
): Pick<GraphDiff, 'addedEdgeIds' | 'removedEdgeIds' | 'edgeStateTransitions' | 'changedEdges'> {
  const leftMap = new Map(leftEdges.map((e) => [e.edgeId, e]));
  const rightMap = new Map(rightEdges.map((e) => [e.edgeId, e]));
  const addedEdgeIds: string[] = [];
  const removedEdgeIds: string[] = [];
  const edgeStateTransitions: Array<{
    readonly edgeId: string;
    readonly leftState: GraphEdge['state'];
    readonly rightState: GraphEdge['state'];
  }> = [];

  for (const [id, rEdge] of rightMap) {
    const lEdge = leftMap.get(id);
    if (!lEdge) {
      addedEdgeIds.push(id);
    } else if (lEdge.state !== rEdge.state) {
      edgeStateTransitions.push({
        edgeId: id,
        leftState: lEdge.state,
        rightState: rEdge.state,
      });
    }
  }
  for (const id of leftMap.keys()) {
    if (!rightMap.has(id)) {
      removedEdgeIds.push(id);
    }
  }

  return {
    addedEdgeIds: addedEdgeIds.sort(),
    removedEdgeIds: removedEdgeIds.sort(),
    changedEdges: rightEdges
      .flatMap((r) => {
        const l = leftMap.get(r.edgeId);
        if (!l) return [];
        const metadataChanged = canonicalStringify(l.metadata) !== canonicalStringify(r.metadata);
        const weightChanged = l.weight !== r.weight;
        const endpointsChanged =
          l.sourceNodeId !== r.sourceNodeId || l.targetNodeId !== r.targetNodeId;
        return metadataChanged || weightChanged || endpointsChanged
          ? [{ edgeId: r.edgeId, metadataChanged, weightChanged, endpointsChanged }]
          : [];
      })
      .sort((a, b) => a.edgeId.localeCompare(b.edgeId)),
    edgeStateTransitions: edgeStateTransitions.sort((a, b) => a.edgeId.localeCompare(b.edgeId)),
  };
}

/** Computes structural, edge-lifecycle, pillar, and theme deltas between two DestinyGraphs */
export function diffDestinyGraphs(left: DestinyGraph, right: DestinyGraph): GraphDiff {
  const nodeDiff = diffGraphNodes(left.nodes, right.nodes);
  const edgeDiff = diffGraphEdges(left.edges, right.edges);

  const themeWeightDeltas = Object.fromEntries(
    ALL_THEME_DOMAINS.map((t) => [
      t,
      Number(((right.themeWeights[t] ?? 0) - (left.themeWeights[t] ?? 0)).toFixed(6)),
    ]),
  ) as Record<ThemeDomain, number>;

  const lp = left.timeContext.pillars;
  const rp = right.timeContext.pillars;

  return {
    leftProfileId: left.profileId,
    rightProfileId: right.profileId,
    leftGraphHash: left.graphHash,
    rightGraphHash: right.graphHash,
    identical: left.graphHash === right.graphHash,
    pillarChangedFlags: {
      year: lp.year.ganzhiIndex !== rp.year.ganzhiIndex,
      month: lp.month.ganzhiIndex !== rp.month.ganzhiIndex,
      day: lp.day.ganzhiIndex !== rp.day.ganzhiIndex,
      hour: (lp.hour?.ganzhiIndex ?? -1) !== (rp.hour?.ganzhiIndex ?? -1),
    },
    ...nodeDiff,
    ...edgeDiff,
    themeWeightDeltas,
  };
}

export interface CompareRuleProfilesParams {
  readonly timeInput: CanonicalTimeInput;
  readonly leftProfile: RuleProfile;
  readonly rightProfile: RuleProfile;
  readonly mode?: DagExecutionMode;
  readonly questionDomain?: QuestionDomain;
  readonly seed?: string;
  readonly plugins?: readonly AnyMetaphysicsPlugin[];
  readonly systemInputs?: Readonly<Record<string, unknown>>;
  readonly overlays?: readonly RuleOverlay[];
}

/**
 * Executes identical spatiotemporal input across two historical school `RuleProfile`s
 * and computes a deterministic `GraphDiff` quantifying every structural divergence.
 */
export function compareRuleProfiles(params: CompareRuleProfilesParams): {
  readonly leftGraph: DestinyGraph;
  readonly rightGraph: DestinyGraph;
  readonly diff: GraphDiff;
} {
  const shared = {
    mode: params.mode ?? 'full',
    ...(params.questionDomain !== undefined ? { questionDomain: params.questionDomain } : {}),
    ...(params.seed !== undefined ? { seed: params.seed } : {}),
    ...(params.plugins !== undefined ? { plugins: params.plugins } : {}),
    ...(params.systemInputs !== undefined ? { systemInputs: params.systemInputs } : {}),
    ...(params.overlays !== undefined ? { overlays: params.overlays } : {}),
  };

  const leftGraph = executeDestinyDag({
    ...shared,
    time: params.timeInput,
    ruleProfile: params.leftProfile,
  });
  const rightGraph = executeDestinyDag({
    ...shared,
    time: params.timeInput,
    ruleProfile: params.rightProfile,
  });

  return {
    leftGraph,
    rightGraph,
    diff: diffDestinyGraphs(leftGraph, rightGraph),
  };
}

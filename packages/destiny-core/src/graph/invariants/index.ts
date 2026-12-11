import {
  deriveHourStemFromDayStem,
  deriveMonthStemFromYearStem,
  isCanonicalTimeContext,
} from '../../kernel/index.js';
import type { AnyMetaphysicsPlugin } from '../../plugin/index.js';
import { CONFIDENCE_RANK } from '../../types/index.js';
import { computeDestinyGraphHash } from '../serializer.js';
import { checkPhase3Invariants } from './phase3.js';
import { verifyKlineSeriesInvariants, type BaziKlineSeries } from '../../projectors/kline/index.js';
export { checkPhase3Invariants } from './phase3.js';
import type {
  DestinyGraph,
  GraphNode,
  InvariantCheckReport,
  InvariantViolation,
} from '../types.js';

function checkUniqueIdsAndReferences(
  graph: DestinyGraph,
  violations: InvariantViolation[],
): ReadonlyMap<string, GraphNode> {
  const nodeMap = new Map<string, GraphNode>();
  for (const n of graph.nodes) {
    if (nodeMap.has(n.nodeId)) {
      violations.push({
        code: 'INV_DUPLICATE_NODE_ID',
        severity: 'error',
        message: `Duplicate nodeId "${n.nodeId}" found in DestinyGraph.`,
        offendingIds: [n.nodeId],
      });
    }
    nodeMap.set(n.nodeId, n);
  }

  const edgeIds = new Set<string>();
  for (const e of graph.edges) {
    if (edgeIds.has(e.edgeId)) {
      violations.push({
        code: 'INV_DUPLICATE_EDGE_ID',
        severity: 'error',
        message: `Duplicate edgeId "${e.edgeId}" found in DestinyGraph.`,
        offendingIds: [e.edgeId],
      });
    }
    edgeIds.add(e.edgeId);
    if (!nodeMap.has(e.sourceNodeId) || !nodeMap.has(e.targetNodeId)) {
      violations.push({
        code: 'INV_DANGLING_EDGE_ENDPOINT',
        severity: 'error',
        message: `Edge "${e.edgeId}" references non-existent endpoint node.`,
        offendingIds: [e.edgeId, e.sourceNodeId, e.targetNodeId],
      });
    }
  }
  return nodeMap;
}

function checkNodeAcyclicityAndConfidence(
  graph: DestinyGraph,
  nodeMap: ReadonlyMap<string, GraphNode>,
  violations: InvariantViolation[],
): void {
  const state = new Map<string, 0 | 1 | 2>();

  function dfs(nodeId: string): boolean {
    const st = state.get(nodeId) ?? 0;
    if (st === 1) {
      return true;
    }
    if (st === 2) {
      return false;
    }
    state.set(nodeId, 1);
    const node = nodeMap.get(nodeId);
    if (node) {
      for (const depId of node.dependsOn) {
        if (nodeMap.has(depId) && dfs(depId)) {
          return true;
        }
      }
    }
    state.set(nodeId, 2);
    return false;
  }

  for (const n of graph.nodes) {
    for (const depId of n.dependsOn) {
      const parent = nodeMap.get(depId);
      if (!parent) {
        violations.push({
          code: 'INV_MISSING_DEPENDENCY_NODE',
          severity: 'error',
          message: `Node "${n.nodeId}" dependsOn missing node "${depId}".`,
          offendingIds: [n.nodeId, depId],
        });
        continue;
      }
      if (CONFIDENCE_RANK[n.confidence] > CONFIDENCE_RANK[parent.confidence]) {
        violations.push({
          code: 'INV_CONFIDENCE_ESCALATION',
          severity: 'error',
          message: `Node "${n.nodeId}" (${n.confidence}) escalates confidence above parent "${depId}" (${parent.confidence}).`,
          offendingIds: [n.nodeId, depId],
        });
      }
    }
    if (dfs(n.nodeId)) {
      violations.push({
        code: 'INV_DAG_NODE_CYCLE',
        severity: 'error',
        message: `Cycle detected in GraphNode dependsOn chain involving "${n.nodeId}".`,
        offendingIds: [n.nodeId],
      });
    }
  }
}

function checkTimeAndPillarInvariants(graph: DestinyGraph, violations: InvariantViolation[]): void {
  const tc = graph.timeContext;
  if (!isCanonicalTimeContext(tc) || !tc.trueSolarAudit.immutableLock) {
    violations.push({
      code: 'INV_TIME_LOCK_MISSING',
      severity: 'error',
      message: 'DestinyGraph timeContext lacks immutable CanonicalTimeContext lock.',
      offendingIds: ['kernel:time:canonical'],
    });
    return;
  }

  const { year, month, day, hour } = tc.pillars;
  const pillarsToCheck = hour ? [year, month, day, hour] : [year, month, day];
  for (const p of pillarsToCheck) {
    if (p.stemIndex % 2 !== p.branchIndex % 2) {
      violations.push({
        code: 'INV_PILLAR_PARITY_MISMATCH',
        severity: 'error',
        message: `Invalid stem/branch parity (${p.stemIndex}, ${p.branchIndex}).`,
        offendingIds: ['kernel:time:canonical'],
      });
    }
  }

  if (tc.policy.yearPillarBoundary === 'lichun_exact') {
    const expectedMonthStem = deriveMonthStemFromYearStem(year.stemIndex, month.branchIndex);
    if (expectedMonthStem !== month.stemIndex) {
      violations.push({
        code: 'INV_FIVE_TIGER_DUN_MISMATCH',
        severity: 'error',
        message: `Month stem ${month.stemIndex} violates Five-Tiger Dun for year stem ${year.stemIndex}.`,
        offendingIds: ['kernel:pillar:year', 'kernel:pillar:month'],
      });
    }
  }

  if (hour) {
    const refDayStem =
      tc.ziEvaluation.isLateZiWindow && tc.policy.ziHourSplitMode === 'split_early_late_23'
        ? (day.stemIndex + 1) % 10
        : day.stemIndex;
    const expectedHourStem = deriveHourStemFromDayStem(refDayStem, hour.branchIndex);
    if (expectedHourStem !== hour.stemIndex) {
      violations.push({
        code: 'INV_FIVE_RAT_DUN_MISMATCH',
        severity: 'error',
        message: `Hour stem ${hour.stemIndex} violates Five-Rat Dun for effective day stem ${refDayStem}.`,
        offendingIds: ['kernel:pillar:day', 'kernel:pillar:hour'],
      });
    }
  }
}

function checkHashAndPluginInvariants(
  graph: DestinyGraph,
  plugins: readonly AnyMetaphysicsPlugin[],
  violations: InvariantViolation[],
): void {
  const { graphHash: _actual, ...withoutHash } = graph;
  const expectedHash = computeDestinyGraphHash(withoutHash);
  if (expectedHash !== graph.graphHash) {
    violations.push({
      code: 'INV_GRAPH_HASH_MISMATCH',
      severity: 'error',
      message: `Graph hash mismatch: expected "${expectedHash}", got "${graph.graphHash}".`,
      offendingIds: [],
    });
  }

  for (const plugin of plugins) {
    if (
      graph.activeSystems.includes(plugin.systemId) &&
      plugin.requiresQuestionDomain &&
      !graph.questionDomain
    ) {
      violations.push({
        code: 'INV_MISSING_DIVINATION_QUESTION_DOMAIN',
        severity: 'error',
        message: `Active divination plugin "${plugin.systemId}" requires questionDomain.`,
        offendingIds: [plugin.systemId],
      });
    }
    if (plugin.checkInvariants && graph.activeSystems.includes(plugin.systemId)) {
      violations.push(...plugin.checkInvariants(graph));
    }
  }
}

/**
 * L5 Formal Invariant Verifier.
 * Audits DAG acyclicity, unique deterministic IDs, confidence lattice monotonicity,
 * SHA-256 `graphHash` integrity, anti-double-solar-correction lock, Five-Tiger/Five-Rat
 * calendar identities, and registered plugin invariants.
 */
export function runInvariantChecks(
  graph: DestinyGraph,
  options?: {
    readonly plugins?: readonly AnyMetaphysicsPlugin[];
    readonly klineSeries?: readonly BaziKlineSeries[];
  },
): InvariantCheckReport {
  const violations: InvariantViolation[] = [];
  const plugins = options?.plugins ?? [];

  const nodeMap = checkUniqueIdsAndReferences(graph, violations);
  checkNodeAcyclicityAndConfidence(graph, nodeMap, violations);
  checkTimeAndPillarInvariants(graph, violations);
  checkHashAndPluginInvariants(graph, plugins, violations);
  violations.push(...checkPhase3Invariants(graph));
  for (const series of options?.klineSeries ?? []) {
    violations.push(...verifyKlineSeriesInvariants(series, undefined, graph));
  }

  const hasError = violations.some((v) => v.severity === 'error');
  return {
    passed: !hasError,
    checkedCount: 8 + plugins.length + (options?.klineSeries?.length ?? 0),
    violations,
  };
}

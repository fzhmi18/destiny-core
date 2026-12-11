import { hashCanonical } from 'destiny-core/kernel';
import type { DestinyGraph, InvariantViolation } from 'destiny-core/graph';
import { buildQizhengChart } from './chart.js';
import { buildQizhengLimits } from './limits.js';
import { QizhengInputSchema, QizhengRuleProfileSchema } from './profile.js';
import { evaluateQizhengRelationships } from './relationships.js';
import { evaluateQizhengPatterns } from './evaluator.js';
import { diagnoseQizheng } from './static.js';
import { sampleQizhengTransits } from './transits.js';
import { buildQizhengGraph } from './graph.js';

export function checkQizhengInvariants(graph: DestinyGraph): readonly InvariantViolation[] {
  if (!graph.activeSystems.includes('qizheng')) return [];
  try {
    return replayViolations(graph);
  } catch {
    return [
      {
        code: 'INV_QIZHENG_INVALID',
        message: 'Malformed chart/profile or invalid mansion circuit.',
        severity: 'error',
        offendingIds: ['qizheng:QZ1'],
      },
    ];
  }
}
function replayViolations(graph: DestinyGraph): InvariantViolation[] {
  const actual = graph.nodes.find((n) => n.nodeId === 'qizheng:QZ1')?.payload;
  const workbench = graph.nodes.find((n) => n.nodeId === 'qizheng:QZ4')?.payload;
  const profile = QizhengRuleProfileSchema.parse(actual?.profile);
  const input = QizhengInputSchema.parse(workbench?.input);
  const chart = buildQizhengChart(graph.timeContext, profile),
    relations = evaluateQizhengRelationships(chart);
  const rules = evaluateQizhengPatterns(chart),
    diagnostics = diagnoseQizheng(chart, relations);
  const limits = buildQizhengLimits(chart),
    transits = sampleQizhengTransits(chart, input, graph.timeContext.ianaTimeZone);
  const expected = buildQizhengGraph(chart, relations, rules, diagnostics, limits, transits, input);
  const violations: InvariantViolation[] = [];
  const expectedIds = new Set(expected.nodes.map((n) => n.nodeId));
  const extras = graph.nodes.filter((n) => n.systemId === 'qizheng' && !expectedIds.has(n.nodeId));
  if (extras.length)
    violations.push({
      code: 'INV_QIZHENG_EXTRA_NODES',
      message: 'Unexpected Qizheng evidence nodes.',
      severity: 'error',
      offendingIds: extras.map((n) => n.nodeId),
    });
  for (const node of expected.nodes) {
    const found = graph.nodes.find((n) => n.nodeId === node.nodeId);
    if (hashCanonical(found?.payload ?? null) !== hashCanonical(node.payload))
      violations.push({
        code: 'INV_QIZHENG_REPLAY',
        message: 'Qizheng payload does not reproduce from L0 and explicit profile/input.',
        severity: 'error',
        offendingIds: [node.nodeId],
      });
  }
  const actualEdges = graph.edges
    .filter((e) => e.systemId === 'qizheng')
    .map(edgeFacts)
    .sort((a, b) => a.id.localeCompare(b.id));
  const expectedEdges = expected.edges.map(edgeFacts).sort((a, b) => a.id.localeCompare(b.id));
  if (hashCanonical(actualEdges) !== hashCanonical(expectedEdges))
    violations.push({
      code: 'INV_QIZHENG_EDGES',
      message: 'Directed relation evidence has been changed.',
      severity: 'error',
      offendingIds: ['qizheng:QZ2'],
    });
  return violations;
}
function edgeFacts(e: DestinyGraph['edges'][number]) {
  return {
    id: e.edgeId,
    type: e.relationType,
    source: e.sourceNodeId,
    target: e.targetNodeId,
    metadata: e.metadata,
    participants: e.participantNodeIds,
    state: e.state,
    weight: e.weight,
  };
}

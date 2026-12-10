import type { DestinyGraph, GraphNode, InvariantViolation } from '../../graph/types.js';
import { ZIPING_PATTERN_REGISTRY } from './registries/ziping-patterns.registry.js';
import type {
  B2ShishenSilingPayload,
  B5PatternPayload,
  B6UsefulGodPayload,
  B7ShenshaPayload,
} from './types.js';

function checkSilingAndShenshaNodes(
  nodeMap: ReadonlyMap<string, GraphNode>,
  violations: InvariantViolation[],
): void {
  const b2Node = nodeMap.get('bazi:b2:shishen_siling');
  if (b2Node) {
    const b2 = b2Node.payload as unknown as B2ShishenSilingPayload;
    const sumDays = b2.siling.segments.reduce((acc, s) => acc + s.scaledDays, 0);
    if (Math.abs(sumDays - b2.siling.exactSolarMonthDays) > 1e-3) {
      violations.push({
        code: 'INV_BAZI_SILING_CONSERVATION',
        severity: 'error',
        message: `Siling segment sum (${sumDays}) diverges from exactSolarMonthDays (${b2.siling.exactSolarMonthDays}).`,
        offendingIds: ['bazi:b2:shishen_siling'],
      });
    }
  }

  const b7Node = nodeMap.get('bazi:b7:shensha');
  if (b7Node) {
    const b7 = b7Node.payload as unknown as B7ShenshaPayload;
    const allHeur =
      b7Node.confidence === 'heuristic' && b7.hits.every((h) => h.confidence === 'heuristic');
    if (!allHeur) {
      violations.push({
        code: 'INV_BAZI_SHENSHA_HEURISTIC',
        severity: 'error',
        message: 'B7 Shensha node and all Shensha hits must maintain heuristic confidence.',
        offendingIds: ['bazi:b7:shensha'],
      });
    }
  }
}

function checkSpecialTrendConsistency(
  b2: B2ShishenSilingPayload,
  b5: B5PatternPayload,
  b6: B6UsefulGodPayload,
  violations: InvariantViolation[],
): void {
  if (b5.category === 'dominant' || b5.category === 'transform') {
    const domWx = ZIPING_PATTERN_REGISTRY[b5.patternCode].dominantElement ?? b2.dayMasterWuxing;
    const domTier = b6.elementTiers[domWx];
    if (domTier === 'unfavorable_ji' || domTier === 'enemy_chou') {
      violations.push({
        code: 'INV_BAZI_SPECIAL_TREND_CONSISTENCY',
        severity: 'error',
        message: `Dominant/transform pattern "${b5.patternCode}" contradicts B6 tier "${domTier}" for "${domWx}".`,
        offendingIds: ['bazi:b5:ziping_pattern', 'bazi:b6:qiongtong_arbiter'],
      });
    }
    return;
  }

  if (b5.category === 'follow') {
    const dmTier = b6.elementTiers[b2.dayMasterWuxing];
    if (dmTier === 'useful_primary' || dmTier === 'favorable_joy') {
      violations.push({
        code: 'INV_BAZI_SPECIAL_TREND_CONSISTENCY',
        severity: 'error',
        message: `Follow pattern "${b5.patternCode}" illegally assigns self element as "${dmTier}".`,
        offendingIds: ['bazi:b5:ziping_pattern', 'bazi:b6:qiongtong_arbiter'],
      });
    }
  }
}

function checkUnifiedB6AndMedicalBoundary(
  graph: DestinyGraph,
  nodeMap: ReadonlyMap<string, GraphNode>,
  violations: InvariantViolation[],
): void {
  const b2Node = nodeMap.get('bazi:b2:shishen_siling');
  const b5Node = nodeMap.get('bazi:b5:ziping_pattern');
  const b6Node = nodeMap.get('bazi:b6:qiongtong_arbiter');

  if (b2Node && b5Node && b6Node) {
    const b2 = b2Node.payload as unknown as B2ShishenSilingPayload;
    const b5 = b5Node.payload as unknown as B5PatternPayload;
    const b6 = b6Node.payload as unknown as B6UsefulGodPayload;
    checkSpecialTrendConsistency(b2, b5, b6, violations);

    for (const n of graph.nodes) {
      const isDownstream =
        n.nodeId.startsWith('bazi:static:') || n.nodeId.startsWith('bazi:dynamic:');
      if (isDownstream && n.payload['anchoredToB6Primary'] !== b6.primaryUsefulElement) {
        violations.push({
          code: 'INV_BAZI_UNIFIED_B6_ANCHOR',
          severity: 'error',
          message: `Node "${n.nodeId}" anchoredToB6Primary diverges from B6 (${b6.primaryUsefulElement}).`,
          offendingIds: [n.nodeId, 'bazi:b6:qiongtong_arbiter'],
        });
      }
    }
  }

  const healthNode = nodeMap.get('bazi:static:health');
  if (healthNode) {
    const hasDisclaimer = healthNode.payload['medicalDisclaimerRequired'] === true;
    const hasLimitation = graph.observabilityLimitations.some(
      (l) => l.code === 'MEDICAL_DIAGNOSIS_PROHIBITED',
    );
    if (!hasDisclaimer || !hasLimitation) {
      violations.push({
        code: 'INV_BAZI_MEDICAL_BOUNDARY',
        severity: 'error',
        message: 'Bazi health diagnostic lacks mandatory MEDICAL_DIAGNOSIS_PROHIBITED metadata.',
        offendingIds: ['bazi:static:health'],
      });
    }
  }
}

export function checkBaziGraphInvariants(graph: DestinyGraph): readonly InvariantViolation[] {
  const violations: InvariantViolation[] = [];
  const nodeMap = new Map(graph.nodes.map((n) => [n.nodeId, n]));
  checkSilingAndShenshaNodes(nodeMap, violations);
  checkUnifiedB6AndMedicalBoundary(graph, nodeMap, violations);
  return violations;
}

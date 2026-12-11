import type { GraphNode } from 'destiny-core/graph';
import type { ClauseKey, ConfidenceLevel } from 'destiny-core/types';
import { minConfidence } from 'destiny-core/types';
import type { TaiyiCalculation } from './foundation.js';

function node(
  id: string,
  payload: Readonly<Record<string, unknown>>,
  dependsOn: readonly string[],
  confidence: ConfidenceLevel,
  clauseKeys: readonly ClauseKey[] = ['taiyi:boundary.modern_empirical_scope'],
): GraphNode {
  return {
    nodeId: `taiyi:${id}`,
    systemId: 'taiyi',
    kind: `taiyi_${id.toLowerCase()}`,
    confidence,
    dependsOn,
    themeTags: [],
    payload,
    ruleRefs: [
      {
        ruleId: `taiyi.${id}.v1`,
        canonSourceId: 'taiyi_jinjing_shijing',
        sectionCode: 'jinjing.1-3',
        schoolTag: 'taiyi_explicit_profile',
      },
    ],
    clauseKeys,
  };
}
export function buildTaiyiGraph(c: TaiyiCalculation) {
  const computational = minConfidence('derived', c.timeConfidence);
  const interpretive = minConfidence('heuristic', c.timeConfidence);
  return {
    nodes: [
      node(
        'TY1',
        { ...c.foundation },
        [
          'kernel:time:canonical',
          'kernel:pillar:year',
          'kernel:pillar:month',
          'kernel:pillar:day',
          ...(c.foundation.accumulation.hours === null ? [] : ['kernel:pillar:hour']),
        ],
        computational,
        ['taiyi:epoch.day', 'taiyi:huayao.year_stem'],
      ),
      node('TY2', { counts: c.counts }, ['taiyi:TY1'], computational, [
        'taiyi:count.host',
        'taiyi:count.guest',
        'taiyi:count.fixed',
      ]),
      node(
        'TY3',
        { geometry: c.geometry, strategy: c.strategy, lifeChart: c.foundation.lifeChart },
        ['taiyi:TY1', 'taiyi:TY2'],
        interpretive,
        [
          'taiyi:boundary.modern_empirical_scope',
          'taiyi:strategy.classical_advantage',
          ...geometryClauseKeys(c),
        ],
      ),
      node(
        'TY4',
        {
          input: c.input,
          profile: c.profile,
          pendingCollation: c.pending,
          accumulationLedger: c.foundation.accumulation.ledger,
          threeCountLedgers: c.counts
            ? {
                host: c.counts.host?.ledger ?? null,
                guest: c.counts.guest?.ledger ?? null,
                fixed: c.counts.fixed?.ledger ?? null,
              }
            : null,
          geometryHitIds: c.geometry?.hits.map((h) => h.ruleId) ?? [],
          nextSolsticeUtcMs: c.foundation.solstice.nextBoundaryUtcMs,
          classicalTableDisagreements: { yang: [39, 50], yin: [11, 15] },
        },
        ['taiyi:TY1', 'taiyi:TY2', 'taiyi:TY3'],
        interpretive,
      ),
    ],
    edges: [],
  };
}
function geometryClauseKeys(c: TaiyiCalculation): readonly ClauseKey[] {
  return [...new Set(c.geometry?.hits.map((h) => `taiyi:pattern.${h.family}` as const) ?? [])];
}

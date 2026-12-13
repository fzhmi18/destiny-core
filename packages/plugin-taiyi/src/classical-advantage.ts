import type { ObservabilityLimitation } from 'destiny-core/types';
import type { TaiyiThreeCounts } from './counts.js';

interface GeometryHit {
  readonly family: string;
  readonly ruleId: string;
  readonly status: string;
}
/** Synthesis of Jinjing v3 obstruction and v6 count-comparison rules.
 * Reports a conditional tendency, not a realized victory or probability.
 */
export function classicalTaiyiAdvantage(counts: TaiyiThreeCounts, hits: readonly GeometryHit[]) {
  const classical = hits.filter((h) => h.status === 'classical_geometry');
  const obstructions = classical.filter((h) => ['yan', 'po', 'guan', 'qiu'].includes(h.family));
  const countEvidence = countSummary(counts);
  const reasons = obstructions.map((h) => `${h.family}:${obstructionReason(h.family)}`);
  const delta = (counts.host?.total ?? 0) - (counts.guest?.total ?? 0);
  const outcome = resolveOutcome(counts.status, obstructions, delta);
  return {
    outcome,
    operationalState: obstructions.length ? 'stalemate' : 'unimpeded',
    adjudication: obstructions.length
      ? 'requires_specific_rescue_and_winner_rules'
      : 'count_comparison_only',
    reasons: [
      ...reasons,
      counts.status === 'computed' ? 'jinjing.6.more_less_comparison' : counts.status,
    ],
    countEvidence,
    geometryEvidence: obstructions.map((h) => h.ruleId),
    sourceSections: ['jinjing.3.yan_po_guan_qiu', 'jinjing.6.more_less'],
    interpretation: 'conditional_classical_tendency',
    synthesisConvention:
      'operational_stalemate_is_modern; obstruction_does_not_establish_a_classical_draw',
    observabilityLimitations: advantageLimitations,
  };
}
function obstructionReason(family: string) {
  const meanings: Readonly<Record<string, string>> = {
    yan: 'masking',
    po: 'pressure',
    guan: 'mutual_restraint',
    qiu: 'confinement',
  };
  return meanings[family] ?? family;
}
function resolveOutcome(status: string, hits: readonly GeometryHit[], delta: number) {
  if (status !== 'computed') return 'unavailable';
  // Jinjing's printed examples include victories despite Guan/Qiu.
  // Neither a winner nor a draw follows from obstruction alone.
  if (hits.length) return 'unresolved';
  if (delta === 0) return 'equal';
  return delta > 0 ? 'host' : 'guest';
}

function countSummary(counts: TaiyiThreeCounts) {
  const countEvidence = {
    host: counts.host?.total ?? null,
    guest: counts.guest?.total ?? null,
    fixed: counts.fixed?.total ?? null,
    hostHarmony: counts.host?.classification.harmonyGrade ?? null,
    guestHarmony: counts.guest?.classification.harmonyGrade ?? null,
  };
  return countEvidence;
}

const advantageLimitations: readonly ObservabilityLimitation[] = [
  {
    code: 'TAIYI_PENDING_CLASSICAL_COLLATION',
    systemId: 'taiyi',
    affectedNodeIds: ['taiyi:TY3'],
    severity: 'info',
    clauseKey: 'taiyi:strategy.classical_advantage',
  },
  {
    code: 'TAIYI_MODERN_EMPIRICAL_BOUNDARY',
    systemId: 'taiyi',
    affectedNodeIds: ['taiyi:TY3'],
    severity: 'info',
    clauseKey: 'taiyi:boundary.modern_empirical_scope',
  },
];

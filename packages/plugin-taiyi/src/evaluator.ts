import { taiyiPalaceRingIndex, taiyiSlotPalace } from './chart.js';
import type { TaiyiLayout } from './chart.js';
import type { TaiyiThreeCounts } from './counts.js';
import { mod } from './math.js';
import { TAIYI_PATTERN_REGISTRY } from './registries/patterns.registry.js';
import type { GeometryPredicate, TaiyiRole } from './registries/patterns.registry.js';
import { taiyiStrategicState } from './strategy.js';
import { classicalTaiyiAdvantage } from './classical-advantage.js';

export interface TaiyiPosition {
  readonly ring: number | null;
  readonly palace: number | null;
}
export type TaiyiPositions = Readonly<Record<TaiyiRole, TaiyiPosition>>;
function generalPosition(palace: number | undefined): TaiyiPosition {
  if (palace === undefined) return { ring: null, palace: null };
  return { ring: palace === 5 ? null : taiyiPalaceRingIndex(palace), palace };
}
export function buildTaiyiPositions(layout: TaiyiLayout, counts: TaiyiThreeCounts): TaiyiPositions {
  const eye = (ring: number) => ({ ring, palace: taiyiSlotPalace(ring) });
  return {
    taiyi: generalPosition(layout.taiyiPalace),
    wenchang: eye(layout.wenchang),
    shiji: eye(layout.shiji),
    hostGeneral: generalPosition(counts.host?.general),
    hostDeputy: generalPosition(counts.host?.deputy),
    guestGeneral: generalPosition(counts.guest?.general),
    guestDeputy: generalPosition(counts.guest?.deputy),
  };
}
export function evaluateGeometryPredicate(
  predicate: GeometryPredicate,
  positions: TaiyiPositions,
  ringSize: 12 | 16 = 16,
): boolean {
  if (predicate.kind === 'all')
    return predicate.terms.every((p) => evaluateGeometryPredicate(p, positions, ringSize));
  if (predicate.kind === 'any')
    return predicate.terms.some((p) => evaluateGeometryPredicate(p, positions, ringSize));
  if (predicate.kind === 'bracket') return evaluateBracket(predicate.roles, positions, ringSize);
  const [a, b] = predicate.roles.map((r) => positions[r]);
  if (!a || !b) return false;
  if (predicate.kind === 'same') return samePosition(a, b);
  if (a.ring === null || b.ring === null) return false;
  const distance = mod(a.ring - b.ring, ringSize);
  if (predicate.kind === 'opposite') return distance === ringSize / 2;
  return (
    predicate.kind === 'offset' &&
    distance === mod(frameDistance(predicate.distance, ringSize), ringSize)
  );
}
function frameDistance(distance: number, size: number) {
  return size === 12 && Math.abs(distance) === 2 ? distance / 2 : distance;
}
function samePosition(a: TaiyiPosition, b: TaiyiPosition) {
  return (a.ring !== null && a.ring === b.ring) || (a.palace !== null && a.palace === b.palace);
}
function evaluateBracket(
  roles: readonly [TaiyiRole, TaiyiRole, TaiyiRole],
  positions: TaiyiPositions,
  ringSize: 12 | 16,
) {
  const a = positions[roles[0]].ring,
    middle = positions[roles[1]].ring,
    b = positions[roles[2]].ring;
  if (a === null || middle === null || b === null) return false;
  const spacing = ringSize === 12 ? 1 : middle % 2 === 0 ? 2 : 1;
  const left = mod(a - middle, ringSize),
    right = mod(b - middle, ringSize);
  return (
    (left === spacing && right === ringSize - spacing) ||
    (right === spacing && left === ringSize - spacing)
  );
}
function rolesIn(predicate: GeometryPredicate): TaiyiRole[] {
  return 'roles' in predicate ? [...predicate.roles] : predicate.terms.flatMap(rolesIn);
}
export function evaluateTaiyiGeometry(
  positions: TaiyiPositions,
  school: 'all_witnesses' | 'jinjing_v3' | 'rendao_698' = 'all_witnesses',
  ringSize: 12 | 16 = 16,
) {
  const audit = TAIYI_PATTERN_REGISTRY.filter(
    (r) => school === 'all_witnesses' || !r.school || r.school === school,
  ).map((r) => ({
    ruleId: r.ruleId,
    family: r.family,
    sourceSection: r.sourceSection,
    status: r.status,
    school: r.school ?? 'shared',
    interpretationNote: r.interpretationNote ?? null,
    matched: evaluateGeometryPredicate(r.predicate, positions, ringSize),
    evidence: [...new Set(rolesIn(r.predicate))].map((role) => ({
      role,
      position: positions[role],
    })),
  }));
  return {
    positions,
    audit,
    hits: audit.filter((r) => r.matched),
    pendingPatterns: ['tixie_full_printed_example_semantic_collation'],
    geometryConvention:
      ringSize === 12
        ? 'rendao_twelve_lodged_branches'
        : 'adjacent_numbered_palace_or_interstitial_flanks',
  };
}
export function evaluateTaiyiStrategy(
  counts: TaiyiThreeCounts,
  geometry: ReturnType<typeof evaluateTaiyiGeometry>,
) {
  const delta = counts.host && counts.guest ? counts.host.total - counts.guest.total : null;
  const families = new Set(geometry.hits.map((h) => h.family));
  return {
    model: 'modern_structural_heuristic',
    hostRole: 'defender_self_initial_position',
    guestRole: 'attacker_external_change',
    hostMinusGuestCount: delta,
    countAdvantage: delta === null ? 'unknown' : advantage(delta),
    classicalWinner: null,
    classicalAdvantage: classicalTaiyiAdvantage(counts, geometry.hits),
    stateMachine: taiyiStrategicState(geometry.hits),
    actionSignals: [
      ...(families.has('qiu') || families.has('guan')
        ? ['review_deadlock_and_internal_coordination']
        : []),
      ...(families.has('yan') || families.has('po')
        ? ['review_internal_pressure_and_exposure']
        : []),
      ...(delta !== null && delta > 0 ? ['consider_defensive_patience'] : []),
      ...(delta !== null && delta < 0 ? ['review_opponent_initiative'] : []),
    ],
    favorableDirection: null,
    reason:
      'Counts alone do not determine classical victory; seasonal strength and rescue rules remain uncollated.',
  };
}
function advantage(delta: number) {
  return delta === 0 ? 'equal' : delta > 0 ? 'host' : 'guest';
}

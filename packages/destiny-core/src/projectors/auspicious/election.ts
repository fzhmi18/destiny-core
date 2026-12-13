import { DestinyValidationError } from '../../types/errors.js';
import { overlayElementShift, overlayRelationShift, overlayThemeShift } from '../kline/overlay.js';
import { required } from '../../primitives/checked.js';
import { Taboo } from 'tyme4ts';
import { executeDestinyDag } from '../../graph/dag-executor.js';
import type { DestinyGraph } from '../../graph/types.js';
import type { ObservabilityLimitation } from '../../types/index.js';
import type { CanonicalTimeContext } from '../../kernel/index.js';
import { getStemMeta, getBranchMeta, WUXING_ORDER, type Wuxing } from '../../primitives/index.js';
import {
  baziPlugin,
  type B1NatalChartPayload,
  type B6UsefulGodPayload,
} from '../../systems/bazi/index.js';
import { evaluateAlmanac } from '../../systems/almanac/index.js';
import { branchesClash, requireInteger } from '../../systems/liuyao/engine.js';
export type ElectionActivity =
  'marriage' | 'opening' | 'earthwork' | 'moving' | 'contract' | 'travel' | 'cesarean';
const ACTIVITY_TABOO: Record<Exclude<ElectionActivity, 'cesarean'>, string> = {
  marriage: '嫁娶',
  opening: '开市',
  earthwork: '动土',
  moving: '入宅',
  contract: '立券',
  travel: '出行',
};
export interface ElectionParticipant {
  readonly participantId: string;
  readonly graph: DestinyGraph;
}
export interface MedicalElectionWindow {
  readonly startUtcMs: number;
  readonly endUtcMs: number;
  readonly clinicianApproved: true;
}
export interface AuspiciousParams {
  readonly activity: ElectionActivity;
  readonly candidates: readonly CanonicalTimeContext[];
  readonly participants: readonly ElectionParticipant[];
  readonly medicalWindow?: MedicalElectionWindow;
  readonly childGender?: 'male' | 'female';
  readonly maxResults?: number;
}
interface LedgerItem {
  rule: string;
  delta: number;
  participantId: string | null;
  detail: string;
}
function baziPayload<T>(graph: DestinyGraph, id: string): T {
  const payload = graph.nodes.find((n) => n.nodeId === id)?.payload;
  if (!payload)
    throw new DestinyValidationError('ERR_MISSING_EVIDENCE', `Missing Bazi evidence ${id}.`);
  return payload as T;
}
const DIRECTIONS: Record<Wuxing, string> = {
  wood: 'east',
  fire: 'south',
  earth: 'center',
  metal: 'west',
  water: 'north',
};
const COLORS: Record<Wuxing, string> = {
  wood: 'green',
  fire: 'red',
  earth: 'yellow',
  metal: 'white',
  water: 'black',
};

function validateElection(input: AuspiciousParams) {
  if (input.participants.length > 16)
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'At most 16 participants per election.');
  if (
    !['marriage', 'opening', 'earthwork', 'moving', 'contract', 'travel', 'cesarean'].includes(
      input.activity,
    )
  )
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown election activity.');
  requireInteger(input.candidates.length, 1, 4096);
  const ids = input.participants.map((p) => p.participantId);
  if (ids.some((id) => !id) || new Set(ids).size !== ids.length)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Participant IDs must be unique and nonempty.',
    );
  if (input.activity === 'cesarean') validateMedical(input);
}
function validateMedical(input: AuspiciousParams) {
  const window = input.medicalWindow;
  if (!window || window.clinicianApproved !== true)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'A clinician-approved medical window is mandatory.',
    );
  if (
    !Number.isFinite(window.startUtcMs) ||
    !Number.isFinite(window.endUtcMs) ||
    window.startUtcMs >= window.endUtcMs
  )
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid medical window.');
  if (!['male', 'female'].includes(input.childGender ?? ''))
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Child gender is required for direction-dependent Dayun.',
    );
}
function participants(input: AuspiciousParams) {
  return input.participants.map((p) => ({
    ...p,
    natal: baziPayload<B1NatalChartPayload>(p.graph, 'bazi:b1:natal_chart'),
    useful: baziPayload<B6UsefulGodPayload>(p.graph, 'bazi:b6:qiongtong_arbiter'),
  }));
}
type Person = ReturnType<typeof participants>[number];
function isUseful(person: Person, element: Wuxing) {
  return (
    element === person.useful.primaryUsefulElement ||
    person.useful.secondaryJoyElements.includes(element)
  );
}
interface ElectionLedger {
  items: LedgerItem[];
  exclusions: string[];
  add: (rule: string, delta: number, detail: string, participantId?: string) => void;
}
function electionLedger(): ElectionLedger {
  const items: LedgerItem[] = [],
    exclusions: string[] = [];
  return {
    items,
    exclusions,
    add: (rule, delta, detail, participantId) =>
      items.push({ rule, delta, detail, participantId: participantId ?? null }),
  };
}
function calendarLedger(
  time: CanonicalTimeContext,
  activity: ElectionActivity,
  almanac: ReturnType<typeof evaluateAlmanac>,
  ledger: ElectionLedger,
) {
  if (branchesClash(time.pillars.month.branchIndex, time.pillars.day.branchIndex)) {
    ledger.exclusions.push('month_broken');
    ledger.add('month_broken', -30, 'day_month_clash');
  }
  ledger.add('day_ecliptic', almanac.ecliptic ? 8 : -4, 'deity:' + almanac.deity);
  const hour = required(almanac.hours[required(time.pillars.hour).branchIndex]);
  ledger.add('hour_ecliptic', hour.auspicious ? 4 : -2, 'deity:' + hour.deity);
  if (activity === 'cesarean') return;
  const taboo = Taboo.fromName(ACTIVITY_TABOO[activity]).getIndex();
  if (almanac.avoided.includes(taboo)) {
    ledger.exclusions.push('activity_taboo');
    ledger.add('activity_taboo', -20, 'taboo:' + taboo);
  }
  if (almanac.recommended.includes(taboo)) ledger.add('activity_recommended', 10, 'taboo:' + taboo);
}
function personLedger(time: CanonicalTimeContext, p: Person, ledger: ElectionLedger) {
  const dayElement = getStemMeta(time.pillars.day.stemIndex).wuxing,
    hourElement = getStemMeta(required(time.pillars.hour).stemIndex).wuxing;
  const overlayDelta = electionOverlayScore(p.graph, dayElement);
  if (overlayDelta !== 0)
    ledger.add(
      'participant_overlay',
      overlayDelta,
      'effective_overlay_preferences',
      p.participantId,
    );
  for (const [slot, element] of [
    ['day', dayElement],
    ['hour', hourElement],
  ] as const) {
    if (p.useful.tabooElements.includes(element)) {
      ledger.exclusions.push('participant_taboo:' + p.participantId + ':' + slot);
      ledger.add('participant_taboo', -12, slot + ':' + element, p.participantId);
    } else
      ledger.add(
        isUseful(p, element) ? 'participant_useful' : 'participant_neutral',
        isUseful(p, element) ? 6 : 0,
        slot + ':' + element,
        p.participantId,
      );
  }
  if (branchesClash(p.natal.pillars.year.indices.branchIndex, time.pillars.day.branchIndex)) {
    ledger.exclusions.push('participant_year_clash:' + p.participantId);
    ledger.add('participant_year_clash', -15, 'year_day_clash', p.participantId);
  }
}
function childChart(time: CanonicalTimeContext, gender: 'male' | 'female') {
  const graph = executeDestinyDag({
    time,
    plugins: [baziPlugin],
    systemInputs: { bazi: { gender } },
  });
  const natal = baziPayload<B1NatalChartPayload>(graph, 'bazi:b1:natal_chart'),
    useful = baziPayload<B6UsefulGodPayload>(graph, 'bazi:b6:qiongtong_arbiter');
  const firstThreeDayun = natal.dayun.steps.slice(0, 3).map((step) => {
    const stemWeight = useful.finalElementWeights[getStemMeta(step.indices.stemIndex).wuxing],
      branchWeight = useful.finalElementWeights[getBranchMeta(step.indices.branchIndex).wuxing];
    return {
      ...step,
      stemWeight,
      branchWeight,
      rating: (stemWeight + branchWeight) / 2,
      confidence: 'heuristic' as const,
    };
  });
  return {
    graphHash: graph.graphHash,
    pillars: natal.pillars,
    firstThreeDayun,
    primaryUsefulElement: useful.primaryUsefulElement,
  };
}
function evaluateCandidate(
  time: CanonicalTimeContext,
  input: AuspiciousParams,
  people: readonly Person[],
  commonUseful: readonly Wuxing[],
) {
  if (!time.hourKnown || !time.pillars.hour)
    throw new DestinyValidationError(
      'ERR_UNKNOWN_HOUR',
      'Election candidates require a known hour.',
    );
  const almanac = evaluateAlmanac(time),
    ledger = electionLedger();
  const medical = input.activity === 'cesarean';
  if (medical) {
    const window = required(input.medicalWindow);
    if (time.utcEpochMs < window.startUtcMs || time.utcEpochMs >= window.endUtcMs)
      ledger.exclusions.push('outside_medical_window');
  }
  calendarLedger(time, input.activity, almanac, ledger);
  for (const p of people) personLedger(time, p, ledger);
  const dayElement = getStemMeta(time.pillars.day.stemIndex).wuxing;
  if (commonUseful.includes(dayElement)) ledger.add('shared_useful', 10, dayElement);
  const child =
    medical && ledger.exclusions.length === 0
      ? childChart(time, required(input.childGender))
      : null;
  if (child)
    ledger.add(
      'child_dayun',
      Math.round(child.firstThreeDayun.reduce((s, d) => s + d.rating, 0) * 10) / 10,
      'three_step_b6_element_weights',
    );
  return {
    utcEpochMs: time.utcEpochMs,
    graphTime: time,
    almanac,
    exclusionReasons: ledger.exclusions,
    eligible: ledger.exclusions.length === 0,
    score: ledger.items.reduce((s, l) => s + l.delta, 0),
    ledger: ledger.items,
    child,
    tuning: commonUseful.map((element) => ({
      element,
      direction: DIRECTIONS[element],
      color: COLORS[element],
      confidence: 'heuristic' as const,
    })),
  };
}
export function projectAuspicious(input: AuspiciousParams) {
  validateElection(input);
  const people = participants(input),
    commonUseful = WUXING_ORDER.filter(
      (e) => people.length > 0 && people.every((p) => isUseful(p, e)),
    );
  const candidates = input.candidates.map((time) =>
    evaluateCandidate(time, input, people, commonUseful),
  );
  candidates.sort(
    (a, b) =>
      Number(b.eligible) - Number(a.eligible) || b.score - a.score || a.utcEpochMs - b.utcEpochMs,
  );
  const max = requireInteger(input.maxResults ?? 10, 1, 4096);
  return {
    activity: input.activity,
    observabilityLimitations: electionLimitations(input.activity),
    commonUseful,
    conflicts: people.length > 0 && commonUseful.length === 0 ? ['no_shared_useful_element'] : [],
    candidates,
    best: candidates.find((c) => c.eligible) ?? null,
    ranked: candidates.filter((c) => c.eligible).slice(0, max),
    medicalMetadata:
      input.activity === 'cesarean'
        ? {
            medicalPriority: true,
            notMedicalAdvice: true,
            clinicianApprovedWindow: required(input.medicalWindow),
            disclaimerClauseKey: 'almanac:medical_priority',
            noOutcomeGuarantee: true,
            doNotDelayUrgentCare: true,
          }
        : null,
    scoringProfile: 'explicit_heuristic_v1',
    confidence: 'heuristic' as const,
  };
}

function electionLimitations(activity: ElectionActivity): readonly ObservabilityLimitation[] {
  return activity === 'cesarean'
    ? [
        {
          code: 'CESAREAN_MEDICAL_PRIORITY',
          systemId: 'almanac',
          affectedNodeIds: ['almanac:election'],
          severity: 'critical_boundary',
          clauseKey: 'almanac:medical_priority',
        },
      ]
    : [];
}

function electionOverlayScore(graph: DestinyGraph, element: Wuxing): number {
  return Number(
    (
      overlayRelationShift(graph) +
      overlayElementShift(graph, element) +
      overlayThemeShift(graph, 'relationship_union')
    ).toFixed(2),
  );
}

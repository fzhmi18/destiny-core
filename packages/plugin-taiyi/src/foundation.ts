import { DestinyValidationError } from 'destiny-core/types';
import type { CanonicalTimeContext } from 'destiny-core/kernel';
import { accumulateTaiyi, resolveTaiyiDun } from './accumulation.js';
import { buildTaiyiAuxiliaries, buildTaiyiAnnualDoors } from './adornments.js';
import { buildTaiyiLayout, buildTaiyiTopology } from './chart.js';
import { computeTaiyiThreeCounts } from './counts.js';
import { buildTaiyiPositions, evaluateTaiyiGeometry, evaluateTaiyiStrategy } from './evaluator.js';
import { TaiyiInputSchema, TaiyiRuleProfileSchema } from './profile.js';
import type { TaiyiInput, TaiyiRuleProfile } from './profile.js';
import { TAIYI_PENDING } from './registries/foundation.registry.js';
import { buildTaiyiLifeChart } from './life.js';
import { evaluateRendaoGeometry } from './rendao-geometry.js';
import { accumulateRendaoTime } from './rendao-accumulation.js';
import { buildTaiyiHourlyDoors, arrangeTaiyiDoorPlates } from './doors.js';

export function resolveTaiyiProfile(input: TaiyiInput, profile: TaiyiRuleProfile) {
  if (input.accumulationScale && input.accumulationScale !== profile.calcMode)
    throw new DestinyValidationError(
      'ERR_INVALID_PROFILE',
      'Legacy accumulationScale must agree with explicit calcMode.',
    );
  if (input.enableRendaoNatal && profile.calcMode !== 'life_chart')
    throw new DestinyValidationError(
      'ERR_INVALID_PROFILE',
      'Use explicit life_chart calcMode for natal calculations.',
    );
  return profile;
}
export function calculateTaiyi(
  time: CanonicalTimeContext,
  rawInput: TaiyiInput,
  rawProfile: TaiyiRuleProfile,
) {
  const input = TaiyiInputSchema.parse(rawInput);
  const profile = resolveTaiyiProfile(input, TaiyiRuleProfileSchema.parse(rawProfile));
  const accumulation = accumulateTaiyi(time, profile);
  const lifeChart = resolveLife(time, input, profile);
  const solstice = resolveTaiyiDun(time.utcEpochMs);
  const layout = lifeChart
    ? lifeChart.spirits.layout
    : accumulation.bureau === null
      ? null
      : buildTaiyiLayout(
          accumulation.bureau,
          solstice.dun,
          profile.middlePalacePolicy,
          accumulation.activeBranch,
        );
  const counts = layout ? computeTaiyiThreeCounts(layout, profile) : null;
  const geometry = resolveGeometry(lifeChart, layout, counts, profile);
  const rendaoCount =
    lifeChart?.accumulation.heavenCount ??
    accumulateRendaoTime(time, profile.rendaoEpoch).heavenCount;
  return {
    timeConfidence: time.timeConfidence,
    input,
    profile,
    foundation: {
      profile,
      accumulation,
      solstice,
      dunScope: 'all_temporal_modes_requested_profile',
      layout,
      topology: buildTaiyiTopology(),
      auxiliaries: buildTaiyiAuxiliaries(accumulation.ceYear, rendaoCount),
      doors: resolveDoors(profile, accumulation, layout, counts),
      lifeChart,
      lifeChartStatus: lifeChart ? lifeChart.status : 'input_or_mode_unavailable',
    },
    counts,
    geometry,
    strategy: counts && geometry ? evaluateTaiyiStrategy(counts, geometry) : null,
    pending: [...TAIYI_PENDING],
  };
}
export type TaiyiCalculation = ReturnType<typeof calculateTaiyi>;
function resolveGeometry(
  life: ReturnType<typeof resolveLife>,
  layout: ReturnType<typeof buildTaiyiLayout> | null,
  counts: ReturnType<typeof computeTaiyiThreeCounts> | null,
  profile: TaiyiRuleProfile,
) {
  if (life) return evaluateRendaoGeometry(life.spirits);
  if (!layout || !counts) return null;
  return evaluateTaiyiGeometry(buildTaiyiPositions(layout, counts), profile.geometrySchool);
}
function resolveLife(time: CanonicalTimeContext, input: TaiyiInput, profile: TaiyiRuleProfile) {
  if (profile.calcMode !== 'life_chart') return null;
  if (!input.gender || !time.pillars.hour)
    throw new DestinyValidationError(
      'ERR_UNKNOWN_HOUR',
      'Life chart requires explicit gender and a known L0 hour.',
    );
  return buildTaiyiLifeChart(time, input.gender, profile.rendaoEpoch);
}
function resolveDoors(
  profile: TaiyiRuleProfile,
  accumulation: ReturnType<typeof accumulateTaiyi>,
  layout: ReturnType<typeof buildTaiyiLayout> | null,
  counts: ReturnType<typeof computeTaiyiThreeCounts> | null,
) {
  if (!layout || !counts) return null;
  if (profile.calcMode === 'hour' && accumulation.hours !== null)
    return buildTaiyiHourlyDoors(accumulation.hours, layout.dun, layout.taiyiPalace, counts);
  const annual = buildTaiyiAnnualDoors(accumulation.ceYear, layout.taiyiPalace);
  if (!annual || profile.calcMode !== 'year') return null;
  return { ...annual, plates: arrangeTaiyiDoorPlates(layout.taiyiPalace, annual.duty, counts) };
}

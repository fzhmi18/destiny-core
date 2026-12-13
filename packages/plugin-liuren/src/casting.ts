import { DestinyValidationError } from 'destiny-core/types';
import { deriveYuejiangBranchFromSolarLongitude } from 'destiny-core/kernel';
import type { SystemExecutionContext } from 'destiny-core/plugin';
import { buildLiurenChart } from './chart.js';
import { annualLife, arrangeGenerals, decorateBranches } from './adornments.js';
import { mod12 } from './math.js';
import type { LiurenInput, LiurenRuleProfile } from './profile.js';
import { calculateSpirits } from './spirits.js';

function resolveHour(ctx: SystemExecutionContext, input: LiurenInput) {
  const time = ctx.timeContext;
  const casting = input.casting;
  const clockHour = time.pillars.hour?.branchIndex;
  const hours = {
    clock: clockHour,
    living_hour: casting.kind === 'living_hour' ? casting.hourBranchIndex : undefined,
    reported_number: casting.kind === 'reported_number' ? mod12(casting.number - 1) : undefined,
    lot: casting.kind === 'lot' ? ctx.rng.nextInt(0, 11) : undefined,
  };
  const hour = hours[casting.kind];
  if (hour === undefined)
    throw new DestinyValidationError(
      'ERR_UNKNOWN_HOUR',
      'Liuren clock casting requires a known hour.',
    );
  return hour;
}
export function resolveCasting(
  ctx: SystemExecutionContext,
  input: LiurenInput,
  profile: LiurenRuleProfile,
) {
  const time = ctx.timeContext;
  const casting = input.casting;
  const hour = resolveHour(ctx, input);
  if (!time.hourKnown)
    throw new DestinyValidationError(
      'ERR_UNKNOWN_HOUR',
      'Liuren day/night classification requires a known clock hour.',
    );
  const clockHour = time.pillars.hour?.branchIndex;
  const terms = time.solarTerms;
  // Both policies share the same L0 apparent longitude system. Zhongqi uses the
  // containing term interval (a Jie inherits the preceding Zhongqi).
  const zhongqiLongitude = terms.currentTerm.isJie
    ? terms.currentTerm.longitudeDeg - 15
    : terms.currentTerm.longitudeDeg;
  const monthGeneral =
    profile.monthGeneralPolicy === 'true_sun_longitude'
      ? deriveYuejiangBranchFromSolarLongitude(terms.solarApparentLongitudeDeg)
      : deriveYuejiangBranchFromSolarLongitude(zhongqiLongitude);
  const clockDaytime = clockHour !== undefined && clockHour >= 3 && clockHour < 9;
  if (profile.dayNightBoundary === 'mao_you_fixed' && clockHour === undefined) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Fixed day/night boundary requires the actual clock hour.',
    );
  }
  const isDaytime =
    profile.dayNightBoundary === 'local_sunrise_sunset' ? time.diurnal.isDaytime : clockDaytime;
  const chart = buildLiurenChart(time.pillars.day.ganzhiIndex, mod12(monthGeneral - hour), profile);
  const generals = arrangeGenerals(chart, isDaytime);
  return {
    chart,
    ...contextPayload(input),
    casting: {
      kind: casting.kind,
      hourBranch: hour,
      clockHour: clockHour ?? null,
      monthGeneral,
      isDaytime,
      seedFingerprint: casting.kind === 'lot' ? ctx.rng.seedFingerprint : null,
      solarLongitudeDeg: terms.solarApparentLongitudeDeg,
      polarStatus: time.diurnal.polarStatus,
    },
    generals,
    branches: decorateBranches(chart, generals),
    life: annualLife(chart, input.participant),
    spirits: calculateSpirits(chart, time.pillars.month.branchIndex, time.pillars.year.branchIndex),
  };
}
export type LiurenFoundation = ReturnType<typeof resolveCasting>;

function contextPayload(input: LiurenInput) {
  return input.castingContext ? { castingContext: input.castingContext } : {};
}

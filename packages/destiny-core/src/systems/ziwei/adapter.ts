import { DestinyValidationError } from '../../types/errors.js';
import type { astro as IztroAstro } from 'iztro';
import { LunarDay } from 'tyme4ts';
import type { CanonicalTimeContext } from '../../kernel/index.js';
import { requireOptionalPeer } from '../../primitives/optional-peer.js';
import { DEFAULT_ZIWEI_PROFILE, validateZiweiProfile, type ZiweiRuleProfile } from './profile.js';

let iztroAstro: typeof IztroAstro | null = null;
let iztroLoadError: unknown = null;
try {
  const mod = await import('iztro');
  iztroAstro = mod.astro;
} catch (err) {
  iztroLoadError = err;
}

export function adaptIztro(
  time: CanonicalTimeContext,
  gender: 'male' | 'female',
  profile: ZiweiRuleProfile = DEFAULT_ZIWEI_PROFILE,
) {
  const astro = requireOptionalPeer(
    iztroAstro,
    'iztro',
    'destiny-core/systems/ziwei',
    iztroLoadError,
  );
  validateZiweiProfile(profile);
  if (!time.hourKnown)
    throw new DestinyValidationError('ERR_UNKNOWN_HOUR', 'Ziwei requires a known birth hour.');
  const date = time.effectiveSolarDate;
  const hour = Math.floor(date.secondsSinceMidnight / 3600);
  const timeIndex = hour === 23 ? 12 : Math.floor((hour + 1) / 2);
  const mutagens = Object.fromEntries(
    Object.entries(profile.sihuaTable).map(([key, row]) => [key, [...row]]),
  );
  // withOptions owns a per-chart configuration snapshot; no global astro.config mutation.
  const physicalDate = `${date.year}-${date.month}-${date.day}`;
  const placementDate = resolvePlacementDate(time, profile, physicalDate);
  const chart = astro.withOptions({
    type: 'solar',
    dateStr: placementDate,
    timeIndex,
    gender,
    fixLeap: profile.leapMonthPolicy !== 'as_current_month',
    language: 'zh-CN',
    config: {
      mutagens: mutagens as NonNullable<
        NonNullable<Parameters<typeof astro.withOptions>[0]['config']>['mutagens']
      >,
      yearDivide: 'normal',
      horoscopeDivide: profile.annualBoundary === 'lichun' ? 'exact' : 'normal',
      dayDivide: profile.lateZiPolicy === 'next_day' ? 'forward' : 'current',
      algorithm: profile.school === 'zhongzhou' ? 'zhongzhou' : 'default',
    },
  });
  // The normalized date is an input to placement arithmetic only. It never replaces L0.
  // A same-day following-month donor preserves year, lunar day and hour. Late-half leap
  // dates use native split-15 arithmetic, retaining even a lunar day 30 in a short month.
  chart.solarDate = physicalDate;
  return Object.assign(chart, {
    placementAudit: {
      canonicalUtcMs: time.utcEpochMs,
      physicalDate,
      placementDate,
      policy: profile.leapMonthPolicy,
    },
  });
}
function resolvePlacementDate(
  time: CanonicalTimeContext,
  profile: ZiweiRuleProfile,
  physical: string,
): string {
  const lunar = time.lunarDate;
  if (!lunar.isLeapMonth || profile.leapMonthPolicy !== 'as_next_month' || lunar.lunarDay > 15)
    return physical;
  if (lunar.lunarMonth === 12)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Leap twelfth-month normalization needs an explicit year-stem policy.',
    );
  const solar = LunarDay.fromYmd(
    lunar.lunarYear,
    lunar.lunarMonth + 1,
    lunar.lunarDay,
  ).getSolarDay();
  return `${solar.getYear()}-${solar.getMonth()}-${solar.getDay()}`;
}
export type IztroChart = ReturnType<typeof adaptIztro>;

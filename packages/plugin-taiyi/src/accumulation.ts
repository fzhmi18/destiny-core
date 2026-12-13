import type { ObservabilityLimitation } from 'destiny-core/types';
import { DestinyValidationError } from 'destiny-core/types';
import {
  findExactLichunUtcMs,
  findSolarTermInYearUtcMs,
  guardNoSecondarySolarCorrection,
} from 'destiny-core/kernel';
import type { CanonicalTimeContext } from 'destiny-core/kernel';
import { mod, integer } from './math.js';
import type { TaiyiRuleProfile } from './profile.js';
import { TAIYI_EPOCH_REGISTRY } from './registries/foundation.registry.js';

export function resolveTaiyiDun(utcMs: number) {
  if (!Number.isFinite(utcMs) || !Number.isFinite(new Date(utcMs).getTime()))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid UTC timestamp.');
  const y = new Date(utcMs).getUTCFullYear();
  const summer = findSolarTermInYearUtcMs(y, 'xiazhi');
  const winter = findSolarTermInYearUtcMs(y, 'dongzhi');
  if (utcMs >= winter)
    return {
      dun: 'yang' as const,
      previousBoundaryUtcMs: winter,
      nextBoundaryUtcMs: findSolarTermInYearUtcMs(y + 1, 'xiazhi'),
    };
  if (utcMs >= summer)
    return { dun: 'yin' as const, previousBoundaryUtcMs: summer, nextBoundaryUtcMs: winter };
  return {
    dun: 'yang' as const,
    previousBoundaryUtcMs: findSolarTermInYearUtcMs(y - 1, 'dongzhi'),
    nextBoundaryUtcMs: summer,
  };
}
export function accumulateTaiyi(time: CanonicalTimeContext, profile: TaiyiRuleProfile) {
  guardNoSecondarySolarCorrection(time);
  const date = time.effectiveSolarDate;
  const ceYear = resolveYear(time, profile);
  const epoch = resolveEpoch(profile);
  if (epoch.ceYearOffset === undefined)
    throw new DestinyValidationError('ERR_MISSING_EVIDENCE', 'Custom epoch offset missing.');
  const years = integer(ceYear + epoch.ceYearOffset, 1, Number.MAX_SAFE_INTEGER);
  const monthBranch = time.solarTerms.currentMonthJie.monthBranchIndex;
  const monthYear = date.year + (date.month === 12 && monthBranch === 0 ? 1 : 0);
  const months = integer(
    (monthYear + epoch.ceYearOffset - 1) * 12 + monthBranch + 1,
    1,
    Number.MAX_SAFE_INTEGER,
  );
  const { civilDay, dayOffset, rawDays, dayAlignment, days } = accumulatedDays(time, profile);
  const hourBranch = time.pillars.hour?.branchIndex ?? null;
  const hours =
    hourBranch === null
      ? null
      : integer((days - 1) * 12 + hourBranch + 1, 1, Number.MAX_SAFE_INTEGER);
  requireHour(profile, hours);
  const selected = selectAccumulation(profile.calcMode, { years, months, days, hours });
  const bureau = selected === null ? null : mod(selected - 1, 72) + 1;
  return {
    ceYear,
    epoch,
    years,
    months,
    days,
    hours,
    selected,
    bureau,
    ji: selected === null ? null : Math.floor(mod(selected - 1, 360) / 60) + 1,
    yearInJi: selected === null ? null : mod(selected - 1, 60) + 1,
    yuan: selected === null ? null : Math.floor(mod(selected - 1, 360) / 72) + 1,
    activeBranch: selectedBranch(time, profile, ceYear),
    dayAnchorEpoch: profile.dayAnchorEpoch,
    dayAnchorStatus:
      profile.dayEpochOffset === undefined ? profile.dayAnchorEpoch.calibration : 'custom_offset',
    observabilityLimitations: accumulationLimitations,
    ledger: [
      {
        formula: 'CE year + explicit epoch offset',
        operands: [ceYear, epoch.ceYearOffset],
        result: years,
      },
      {
        formula: '(month year + epoch offset - 1) * 12 + Zi-based Jie month',
        operands: [monthYear, epoch.ceYearOffset, monthBranch + 1],
        result: months,
      },
      {
        formula:
          'civil JDN + (anchor accumulated day - anchor civil JDN), or explicit custom offset',
        operands: [civilDay, dayOffset],
        result: rawDays,
      },
      {
        formula: 'candidate days + L0 sexagenary rollover alignment',
        operands: [rawDays, dayAlignment],
        result: days,
      },
      {
        formula: '(accumulated days - 1) * 12 + L0 hour branch + 1; inherits daily anchor boundary',
        operands: [days, hourBranch],
        result: hours,
      },
      {
        formula: 'selected accumulation for explicit mode',
        operands: [profile.calcMode],
        result: selected,
      },
      { formula: '((selected - 1) mod 72) + 1', operands: [selected], result: bureau },
    ],
  };
}
function selectAccumulation(
  mode: TaiyiRuleProfile['calcMode'],
  values: { years: number; months: number; days: number; hours: number | null },
) {
  if (mode === 'life_chart') return null;
  return values[`${mode}s`];
}
function selectedBranch(time: CanonicalTimeContext, profile: TaiyiRuleProfile, ceYear: number) {
  if (profile.calcMode === 'month') return time.pillars.month.branchIndex;
  if (profile.calcMode === 'day') return time.pillars.day.branchIndex;
  if (profile.calcMode === 'hour') return time.pillars.hour?.branchIndex ?? 0;
  return mod(ceYear - 4, 12);
}
function resolveYear(time: CanonicalTimeContext, profile: TaiyiRuleProfile) {
  const year = time.effectiveSolarDate.year;
  if (profile.yearBoundary === 'civil_january') return year;
  return year - (time.utcEpochMs < findExactLichunUtcMs(year) ? 1 : 0);
}
function resolveEpoch(profile: TaiyiRuleProfile) {
  if (profile.epochSystem === 'custom_epoch')
    return {
      ceYearOffset: profile.customEpochOffset,
      source: 'explicit_custom_ce_year_offset',
      status: 'custom',
    };
  if (profile.epochSystem === 'jinjing_shijing' && profile.jinjingEpochBasis === 'siku_724_anchor')
    return {
      ceYearOffset: 1936557,
      source: 'Jinjing Siku v1: CE 724 = 1937281; offset 1937281 - 724',
      status: 'transcription_reference',
    };
  return TAIYI_EPOCH_REGISTRY[profile.epochSystem];
}
function requireHour(profile: TaiyiRuleProfile, hours: number | null) {
  if (profile.calcMode === 'hour' && hours === null)
    throw new DestinyValidationError('ERR_UNKNOWN_HOUR', 'Hour mode requires a known L0 hour.');
}

function accumulatedDays(time: CanonicalTimeContext, profile: TaiyiRuleProfile) {
  const date = time.effectiveSolarDate;
  // L0 supplies rollover policy; historical calendar equivalence remains an explicit limitation.
  const midnight = new Date(0);
  midnight.setUTCFullYear(date.year, date.month - 1, date.day);
  const civilDay = Math.floor(midnight.getTime() / 86400000) + 2440588;
  const dayOffset =
    profile.dayEpochOffset ??
    profile.dayAnchorEpoch.accumulatedDay - profile.dayAnchorEpoch.civilJdn;
  const rawDays = civilDay + dayOffset;
  const dayAlignment = mod(time.pillars.day.ganzhiIndex - mod(rawDays - 1, 60) + 30, 60) - 30;
  const days = integer(rawDays + dayAlignment, 1, Number.MAX_SAFE_INTEGER);
  return { civilDay, dayOffset, rawDays, dayAlignment, days };
}

const accumulationLimitations: readonly ObservabilityLimitation[] = [
  {
    code: 'TAIYI_DAY_ANCHOR_PENDING_COLLATION',
    systemId: 'taiyi',
    affectedNodeIds: ['taiyi:TY1'],
    severity: 'info',
    clauseKey: 'taiyi:boundary.modern_empirical_scope',
  },
];

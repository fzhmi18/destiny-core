import { SolarDay } from 'tyme4ts';
import type { CanonicalTimeContext } from '../../kernel/canonical-time.js';
import { required } from '../../primitives/checked.js';
import { DestinyValidationError } from '../../types/errors.js';
import { classicalMetadata, mod, requireClassicalTime } from '../classical-context.js';
import { YEAR_QIAN, MONTH_QIAN, DAY_QIAN, HOUR_QIAN } from './weights.registry.js';
export const BONE_WEIGHT_TABLES = Object.freeze({
  year: Object.freeze([...YEAR_QIAN]),
  month: Object.freeze([...MONTH_QIAN]),
  day: Object.freeze([...DAY_QIAN]),
  hour: Object.freeze([...HOUR_QIAN]),
});

export interface BoneWeightInput {
  readonly time: CanonicalTimeContext;
  readonly gender: 'male' | 'female';
  readonly leapMonthPolicy?: 'repeat_month' | 'next_month' | 'split_at_15';
}
function adoptedMonth(month: number, day: number, leap: boolean, policy: string): number {
  if (!leap || policy === 'repeat_month') return month;
  const advance = policy === 'next_month' || day > 15;
  return advance ? (month % 12) + 1 : month;
}
export function evaluateBoneWeight(input: BoneWeightInput) {
  requireClassicalTime(input.time, true);
  const leapMonthPolicy = input.leapMonthPolicy ?? 'repeat_month';
  if (!['repeat_month', 'next_month', 'split_at_15'].includes(leapMonthPolicy)) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown leap month policy.');
  }
  if (!['male', 'female'].includes(input.gender)) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Gender must be male or female.');
  }
  const time = input.time,
    date = time.effectiveSolarDate;
  const lunar = SolarDay.fromYmd(date.year, date.month, date.day)
    .next(time.ziEvaluation.dayPillarDateOffsetDays)
    .getLunarDay();
  const lunarMonth = lunar.getLunarMonth();
  const lunarYear = lunarMonth.getYear();
  const lunarDay = lunar.getDay();
  const month = adoptedMonth(
    Math.abs(lunarMonth.getMonth()),
    lunarDay,
    lunarMonth.isLeap(),
    leapMonthPolicy,
  );
  const yearIndex = mod(lunarYear - 4, 60);
  const hourBranchIndex = time.ziEvaluation.hourBranchIndex;
  const weightsQian = {
    year: required(YEAR_QIAN[yearIndex]),
    month: required(MONTH_QIAN[month - 1]),
    day: required(DAY_QIAN[lunarDay - 1]),
    hour: required(HOUR_QIAN[hourBranchIndex]),
  };
  const totalQian = Object.values(weightsQian).reduce((sum, weight) => sum + weight, 0);
  if (totalQian < 21 || totalQian > 71) {
    throw new DestinyValidationError(
      'ERR_OUT_OF_RANGE',
      'Bone weight outside the supported verse range.',
    );
  }
  const clauseKey = `bone_weight:verse.${totalQian}` as const;
  return {
    ...classicalMetadata(time, clauseKey, 'bone_weight.ntul9900007270.1946.v1'),
    gender: input.gender,
    leapMonthPolicy,
    weightsQian,
    totalQian,
    liang: Math.floor(totalQian / 10),
    qian: totalQian % 10,
    adoptedLunar: {
      year: lunarYear,
      month,
      day: lunarDay,
      isLeapMonth: lunarMonth.isLeap(),
      nominalMonth: Math.abs(lunarMonth.getMonth()),
    },
    hourBranchIndex,
    yearIndex,
    clauseKey,
    samplingRecords: [],
    verseGenderProfile: 'shared_1946_witness',
    asOfUtcMs: time.utcEpochMs,
  };
}

import { SolarDay } from 'tyme4ts';
import type { CanonicalTimeContext } from '../../kernel/canonical-time.js';
import { DestinyValidationError } from '../../types/errors.js';
import { required } from '../../primitives/checked.js';
import {
  classicalMetadata,
  mod,
  positiveInteger,
  requireClassicalTime,
} from '../classical-context.js';

export const XIAOLIUREN_PALACES = [
  'da_an',
  'liu_lian',
  'su_xi',
  'chi_kou',
  'xiao_ji',
  'kong_wang',
] as const;
/** Explicit project extension, not an assertion of a unique nine-palace classical lineage. */
export const XIAOLIUREN_NINE_PALACES = [
  ...XIAOLIUREN_PALACES,
  'bing_fu',
  'tao_hua',
  'tian_de',
] as const;
export interface XiaoliurenInput {
  readonly time: CanonicalTimeContext;
  readonly mode: 'time' | 'numbers';
  readonly numbers?: readonly [number, number, number];
  readonly rule?: 'six_spirits' | 'nine_palaces';
  readonly leapMonthPolicy?: 'repeat_month' | 'next_month';
}
function timeNumbers(input: XiaoliurenInput): readonly [number, number, number] {
  const time = input.time;
  const date = time.effectiveSolarDate;
  // Calendar conversion only: use the L0 day-rollover offset, never resolve/correct time again.
  const lunar = SolarDay.fromYmd(date.year, date.month, date.day)
    .next(time.ziEvaluation.dayPillarDateOffsetDays)
    .getLunarDay();
  const month = lunar.getLunarMonth().getMonth();
  const leap = lunar.getLunarMonth().isLeap() && input.leapMonthPolicy === 'next_month';
  return [Math.abs(month) + (leap ? 1 : 0), lunar.getDay(), time.ziEvaluation.hourBranchIndex + 1];
}
export function evaluateXiaoliuren(input: XiaoliurenInput) {
  requireClassicalTime(input.time, input.mode === 'time');
  const rule = input.rule ?? 'six_spirits';
  if (
    !['six_spirits', 'nine_palaces'].includes(rule) ||
    !['time', 'numbers'].includes(input.mode)
  ) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown Xiaoliuren mode or rule.');
  }
  if (
    input.leapMonthPolicy !== undefined &&
    !['repeat_month', 'next_month'].includes(input.leapMonthPolicy)
  ) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown leap-month policy.');
  }
  if (input.mode === 'numbers' && input.numbers === undefined) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Three numbers required.');
  }
  const numbers = input.mode === 'numbers' ? required(input.numbers) : timeNumbers(input);
  if (numbers.length !== 3)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Three numbers required.');
  numbers.forEach(positiveInteger);
  const order = rule === 'six_spirits' ? XIAOLIUREN_PALACES : XIAOLIUREN_NINE_PALACES;
  const monthIndex = mod(numbers[0] - 1, order.length);
  const dayIndex = mod(monthIndex + mod(numbers[1] - 1, order.length), order.length);
  const hourIndex = mod(dayIndex + mod(numbers[2] - 1, order.length), order.length);
  const palace = (index: number) => ({
    index,
    sequence: index + 1,
    code: required(order[index]),
    clauseKey: `xiaoliuren:palace.${index + 1}` as const,
  });
  return {
    ...classicalMetadata(input.time, 'xiaoliuren:counting', `xiaoliuren.${rule}.inclusive.v1`),
    mode: input.mode,
    rule,
    numbers,
    palaceOrder: order,
    monthPalace: palace(monthIndex),
    dayPalace: palace(dayIndex),
    hourPalace: palace(hourIndex),
    mainPalace: palace(hourIndex),
    leapMonthPolicy: input.leapMonthPolicy ?? 'repeat_month',
    dayBoundary: input.time.policy.ziHourSplitMode,
    dayOffset: input.time.ziEvaluation.dayPillarDateOffsetDays,
  };
}

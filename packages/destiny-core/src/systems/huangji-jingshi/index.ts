import type { CanonicalTimeContext } from '../../kernel/canonical-time.js';
import { findExactLichunUtcMs } from '../../kernel/astronomy-solar.js';
import { describeHexagram } from '../../primitives/hexagrams-topology.js';
import { required } from '../../primitives/checked.js';
import { DestinyValidationError } from '../../types/errors.js';
import {
  classicalMetadata,
  mod,
  requireClassicalTime,
  requireSupportedYear,
} from '../classical-context.js';

function reverseSixBits(value: number): number {
  let result = 0;
  for (let bit = 0; bit < 6; bit++) result = (result << 1) | ((value >> bit) & 1);
  return result;
}
/** Fu through Guai, then Gou through Bo; Qian/Kun/Kan/Li are excluded. */
export const HUANGJI_CYCLE_MASKS: readonly number[] = [
  ...Array.from({ length: 32 }, (_, i) => reverseSixBits(i + 32)),
  ...Array.from({ length: 32 }, (_, i) => reverseSixBits(31 - i)),
].filter((mask) => ![0, 63, 18, 45].includes(mask));
const ORIGIN_YEAR = -67016; // Astronomical year numbering: 67017 BCE.
export interface HuangjiJingshiInput {
  readonly time: CanonicalTimeContext;
  readonly mode: 'year' | 'date';
  readonly year?: number;
}
function interval(year: number, length: number) {
  const index = Math.floor((year - ORIGIN_YEAR) / length);
  const startYear = ORIGIN_YEAR + index * length;
  return { index: index + 1, startYear, endYearExclusive: startYear + length };
}
function hexagram(mask: number) {
  return { ...describeHexagram(mask), clauseKey: `huangji:hexagram.${mask}` as const };
}
function changed(mask: number, lineIndex: number) {
  return hexagram(mask ^ (1 << lineIndex));
}
function resolveYear(input: HuangjiJingshiInput): number {
  if (input.mode === 'year') {
    if (input.year === undefined)
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Year required.');
    return input.year;
  }
  if (input.mode !== 'date')
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown Huangji mode.');
  const year = input.time.effectiveSolarDate.year;
  return year - (input.time.utcEpochMs < findExactLichunUtcMs(year) ? 1 : 0);
}
/** User-authorized v1 homology extension; never represented as a recovered ancient daily table. */
function dateHexagrams(time: CanonicalTimeContext, yearMask: number) {
  const monthIndex = mod(time.solarTerms.currentMonthJie.monthBranchIndex - 2, 12);
  const monthStart = time.solarTerms.monthJieStartUtcMs;
  const monthEnd = time.solarTerms.nextMonthJieStartUtcMs;
  const fraction = (time.utcEpochMs - monthStart) / (monthEnd - monthStart);
  const dayIndex = Math.max(0, Math.min(29, Math.floor(fraction * 30)));
  const xunIndex = Math.floor(dayIndex / 10);
  const month = changed(yearMask, Math.floor(monthIndex / 2));
  const xun = changed(month.mask6, xunIndex * 2 + (monthIndex % 2));
  const day = changed(xun.mask6, Math.floor(((dayIndex % 10) * 6) / 10));
  const hour = changed(day.mask6, Math.floor(time.ziEvaluation.hourBranchIndex / 2));
  return {
    year: hexagram(yearMask),
    monthJing: month,
    xunWei: xun,
    day,
    hourJing: hour,
    mapping: {
      monthIndex,
      normalizedDay: dayIndex + 1,
      xunIndex,
      hourBranchIndex: time.ziEvaluation.hourBranchIndex,
      monthStartUtcMs: monthStart,
      monthEndUtcMs: monthEnd,
      currentTerm: time.solarTerms.currentTerm.code,
      currentTermStartUtcMs: time.solarTerms.currentTermStartUtcMs,
      nextTermStartUtcMs: time.solarTerms.nextTermStartUtcMs,
      basis: 'exact_jie_interval_30_equal_bins_v1',
      clauseKey: 'huangji:date.homology' as const,
    },
  };
}
export function evaluateHuangjiJingshi(input: HuangjiJingshiInput) {
  requireClassicalTime(input.time, input.mode === 'date');
  requireSupportedYear(
    input.mode === 'date' ? input.time.effectiveSolarDate.year : (input.year ?? NaN),
  );
  const year = resolveYear(input);
  const yunIndex = Math.floor((year - ORIGIN_YEAR) / 360);
  const governingMask = required(HUANGJI_CYCLE_MASKS[mod(Math.floor(yunIndex / 6), 60)]);
  const yun = changed(governingMask, mod(yunIndex, 6));
  const sixty = changed(yun.mask6, Math.floor(mod(year - ORIGIN_YEAR, 360) / 60));
  const ten = changed(sixty.mask6, Math.floor(mod(year - ORIGIN_YEAR, 60) / 10));
  const yearMask = required(HUANGJI_CYCLE_MASKS[mod(year - 2012, 60)]);
  return {
    ...classicalMetadata(
      input.time,
      'huangji:cycles',
      'huangji.origin_67017bce.fu2012.homology.v1',
    ),
    mode: input.mode,
    year,
    yearBoundary: input.mode === 'date' ? 'lichun_exact' : 'gregorian_year_label',
    intervals: {
      yuan: interval(year, 129600),
      hui: interval(year, 10800),
      yun: interval(year, 360),
      shi: interval(year, 30),
      sixty: interval(year, 60),
      ten: interval(year, 10),
    },
    hexagrams: { governing: hexagram(governingMask), yun, sixty, ten, annual: hexagram(yearMask) },
    dateHexagrams: input.mode === 'date' ? dateHexagrams(input.time, yearMask) : null,
    observabilityLimitations: [
      {
        code: 'HISTORICAL_SCHOOL_VARIANTS',
        severity: 'warning' as const,
        clauseKey: 'huangji:date.homology' as const,
      },
    ],
  };
}

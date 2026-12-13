import { DestinyValidationError } from '../types/errors.js';
import { LunarDay } from 'tyme4ts';
import type { ClauseKey, SystemId } from '../types/index.js';
import { findExactLichunUtcMs } from './astronomy-solar.js';
import { resolveCivilTimeToUtc } from './dst-china.js';

export type TemporalCalendarBasis = 'jieqi' | 'lunar_new_year' | 'gregorian';

export interface TemporalSliceInput {
  readonly sliceId: string;
  readonly systemId: SystemId;
  readonly basis: TemporalCalendarBasis;
  /** Target cycle year (e.g. 2024) when computing an annual slice automatically */
  readonly targetYear?: number;
  /** Explicit custom UTC bounds when aligning sub-annual or multi-year slices */
  readonly explicitBounds?: {
    readonly startUtcMs: number;
    readonly endUtcMs: number;
  };
  readonly ianaTimeZone?: string;
}

export interface ResolvedTemporalSlice {
  readonly sliceId: string;
  readonly systemId: SystemId;
  readonly basis: TemporalCalendarBasis;
  readonly startUtcMs: number;
  readonly endUtcMs: number;
  readonly durationMs: number;
}

export interface SpringLichunDiscrepancyWindow {
  readonly year: number;
  readonly order: 'lichun_before_lunar_new_year' | 'lunar_new_year_before_lichun' | 'coincident';
  readonly lichunUtcMs: number;
  readonly lunarNewYearUtcMs: number;
  readonly windowStartUtcMs: number;
  readonly windowEndUtcMs: number;
  readonly durationHours: number;
  readonly hasStaggerAlert: boolean;
  readonly alertClauseKey: ClauseKey;
}

export interface PairwiseTemporalOverlap {
  readonly leftSliceId: string;
  readonly rightSliceId: string;
  readonly intersectionStartUtcMs: number | null;
  readonly intersectionEndUtcMs: number | null;
  readonly intersectionDurationMs: number;
  readonly unionDurationMs: number;
  readonly overlapRatio: number;
}

export interface TemporalAlignment {
  readonly slices: readonly ResolvedTemporalSlice[];
  readonly globalIntersectionStartUtcMs: number | null;
  readonly globalIntersectionEndUtcMs: number | null;
  readonly globalIntersectionDurationMs: number;
  readonly globalUnionDurationMs: number;
  readonly globalOverlapRatio: number;
  readonly pairwiseOverlaps: readonly PairwiseTemporalOverlap[];
  readonly springLichunDiscrepancy?: SpringLichunDiscrepancyWindow;
}

function resolveLunarNewYearMidnightUtcMs(year: number, ianaTimeZone: string): number {
  const solar = LunarDay.fromYmd(year, 1, 1).getSolarDay();
  return resolveCivilTimeToUtc({
    parts: {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
      hour: 0,
      minute: 0,
      second: 0,
    },
    ianaTimeZone,
  }).utcEpochMs;
}

function resolveGregorianJan1MidnightUtcMs(year: number, ianaTimeZone: string): number {
  return resolveCivilTimeToUtc({
    parts: { year, month: 1, day: 1, hour: 0, minute: 0, second: 0 },
    ianaTimeZone,
  }).utcEpochMs;
}

/** Computes exact UTC interval [startUtcMs, endUtcMs) for a single annual temporal basis */
export function resolveAnnualSliceBounds(
  year: number,
  basis: TemporalCalendarBasis,
  ianaTimeZone = 'Asia/Shanghai',
): { readonly startUtcMs: number; readonly endUtcMs: number } {
  switch (basis) {
    case 'jieqi':
      return {
        startUtcMs: findExactLichunUtcMs(year),
        endUtcMs: findExactLichunUtcMs(year + 1),
      };
    case 'lunar_new_year':
      return {
        startUtcMs: resolveLunarNewYearMidnightUtcMs(year, ianaTimeZone),
        endUtcMs: resolveLunarNewYearMidnightUtcMs(year + 1, ianaTimeZone),
      };
    case 'gregorian':
      return {
        startUtcMs: resolveGregorianJan1MidnightUtcMs(year, ianaTimeZone),
        endUtcMs: resolveGregorianJan1MidnightUtcMs(year + 1, ianaTimeZone),
      };
  }
}

/** Computes the exact Spring Festival vs Lichun stagger window for a given cycle year */
export function computeSpringLichunDiscrepancy(
  year: number,
  ianaTimeZone = 'Asia/Shanghai',
): SpringLichunDiscrepancyWindow {
  const lichunUtcMs = findExactLichunUtcMs(year);
  const lunarNewYearUtcMs = resolveLunarNewYearMidnightUtcMs(year, ianaTimeZone);
  const windowStartUtcMs = Math.min(lichunUtcMs, lunarNewYearUtcMs);
  const windowEndUtcMs = Math.max(lichunUtcMs, lunarNewYearUtcMs);
  const diffMs = windowEndUtcMs - windowStartUtcMs;
  const order =
    diffMs === 0
      ? 'coincident'
      : lichunUtcMs < lunarNewYearUtcMs
        ? 'lichun_before_lunar_new_year'
        : 'lunar_new_year_before_lichun';

  return {
    year,
    order,
    lichunUtcMs,
    lunarNewYearUtcMs,
    windowStartUtcMs,
    windowEndUtcMs,
    durationHours: diffMs / 3600000,
    hasStaggerAlert: diffMs > 0,
    alertClauseKey: 'kernel:alignment.spring_lichun_stagger',
  };
}

function resolveOneSlice(input: TemporalSliceInput): ResolvedTemporalSlice {
  const bounds = input.explicitBounds
    ? input.explicitBounds
    : input.targetYear !== undefined
      ? resolveAnnualSliceBounds(input.targetYear, input.basis, input.ianaTimeZone)
      : null;

  if (
    !bounds ||
    !Number.isFinite(bounds.startUtcMs) ||
    !Number.isFinite(bounds.endUtcMs) ||
    bounds.endUtcMs <= bounds.startUtcMs
  ) {
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      `Invalid or missing temporal bounds for slice "${input.sliceId}".`,
    );
  }
  return {
    sliceId: input.sliceId,
    systemId: input.systemId,
    basis: input.basis,
    startUtcMs: bounds.startUtcMs,
    endUtcMs: bounds.endUtcMs,
    durationMs: bounds.endUtcMs - bounds.startUtcMs,
  };
}

function computePairOverlap(
  left: ResolvedTemporalSlice,
  right: ResolvedTemporalSlice,
): PairwiseTemporalOverlap {
  const iStart = Math.max(left.startUtcMs, right.startUtcMs);
  const iEnd = Math.min(left.endUtcMs, right.endUtcMs);
  const iDur = Math.max(0, iEnd - iStart);
  const uDur =
    Math.max(left.endUtcMs, right.endUtcMs) - Math.min(left.startUtcMs, right.startUtcMs);
  return {
    leftSliceId: left.sliceId,
    rightSliceId: right.sliceId,
    intersectionStartUtcMs: iDur > 0 ? iStart : null,
    intersectionEndUtcMs: iDur > 0 ? iEnd : null,
    intersectionDurationMs: iDur,
    unionDurationMs: uDur,
    overlapRatio: uDur > 0 ? iDur / uDur : 0,
  };
}

function collectPairwiseOverlaps(
  slices: readonly ResolvedTemporalSlice[],
): readonly PairwiseTemporalOverlap[] {
  const pairwiseOverlaps: PairwiseTemporalOverlap[] = [];
  for (let i = 0; i < slices.length; i += 1) {
    const sLeft = slices[i] as ResolvedTemporalSlice;
    for (let j = i + 1; j < slices.length; j += 1) {
      const sRight = slices[j] as ResolvedTemporalSlice;
      pairwiseOverlaps.push(computePairOverlap(sLeft, sRight));
    }
  }
  return pairwiseOverlaps;
}

function inferReferenceYear(
  inputs: readonly TemporalSliceInput[],
  explicitYear: number | undefined,
): number | undefined {
  if (explicitYear !== undefined) {
    return explicitYear;
  }
  return inputs.find((x) => x.targetYear !== undefined)?.targetYear;
}

/**
 * Aligns multi-system temporal slices (Jieqi, Lunar New Year, Gregorian), computing exact UTC
 * intersections, overlap ratios, and Spring Festival vs Lichun stagger alerts.
 */
export function alignTemporalSlices(
  inputs: readonly TemporalSliceInput[],
  options?: { readonly referenceYear?: number; readonly ianaTimeZone?: string },
): TemporalAlignment {
  if (inputs.length === 0) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'alignTemporalSlices requires at least one TemporalSliceInput.',
    );
  }
  const slices = inputs.map(resolveOneSlice);
  const maxStart = Math.max(...slices.map((s) => s.startUtcMs));
  const minEnd = Math.min(...slices.map((s) => s.endUtcMs));
  const minStart = Math.min(...slices.map((s) => s.startUtcMs));
  const maxEnd = Math.max(...slices.map((s) => s.endUtcMs));

  const globalIntDur = Math.max(0, minEnd - maxStart);
  const globalUnionDur = Math.max(0, maxEnd - minStart);
  const inferredYear = inferReferenceYear(inputs, options?.referenceYear);
  const tz = options?.ianaTimeZone ?? inputs[0]?.ianaTimeZone ?? 'Asia/Shanghai';

  return {
    slices,
    globalIntersectionStartUtcMs: globalIntDur > 0 ? maxStart : null,
    globalIntersectionEndUtcMs: globalIntDur > 0 ? minEnd : null,
    globalIntersectionDurationMs: globalIntDur,
    globalUnionDurationMs: globalUnionDur,
    globalOverlapRatio: globalUnionDur > 0 ? globalIntDur / globalUnionDur : 0,
    pairwiseOverlaps: collectPairwiseOverlaps(slices),
    ...(inferredYear !== undefined
      ? { springLichunDiscrepancy: computeSpringLichunDiscrepancy(inferredYear, tz) }
      : {}),
  };
}

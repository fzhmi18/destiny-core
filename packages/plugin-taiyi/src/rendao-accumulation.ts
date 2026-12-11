import { computeEquationOfTimeSeconds } from 'destiny-core/kernel';
import type { CanonicalTimeContext } from 'destiny-core/kernel';
import { integer, mod } from './math.js';
import { DEFAULT_RENDAO_EPOCH } from './registries/life.registry.js';
export { DEFAULT_RENDAO_EPOCH } from './registries/life.registry.js';

export interface RendaoEpoch {
  readonly anchorYear: number;
  readonly ancestorFen: number;
  readonly annualFen: number;
}
/** Arts 697/698 literal old-calendar numerator, using 24 Fen-units to preserve every fraction. */
export function accumulateRendao(
  year: number,
  termOrdinal: number,
  elapsedCalendarDays: number,
  epoch: RendaoEpoch = DEFAULT_RENDAO_EPOCH,
) {
  integer(year, -10000, 10000);
  integer(termOrdinal, 1, 24);
  integer(elapsedCalendarDays, 0, 40);
  integer(epoch.anchorYear, -10000, 10000);
  integer(epoch.ancestorFen, 1, Number.MAX_SAFE_INTEGER);
  integer(epoch.annualFen, 1, Number.MAX_SAFE_INTEGER);
  const ancestor = BigInt(epoch.ancestorFen);
  const yearFen = BigInt(year - epoch.anchorYear + 1) * BigInt(epoch.annualFen);
  const termNumerator = BigInt(termOrdinal) * BigInt(epoch.annualFen);
  const dayFen = BigInt(elapsedCalendarDays) * 10000n;
  const totalNumerator = (ancestor + yearFen + dayFen) * 24n + termNumerator;
  const denominator = 240000n;
  const wholeDays =
    totalNumerator >= 0n
      ? totalNumerator / denominator
      : (totalNumerator - denominator + 1n) / denominator;
  const heavenCount = Number((((wholeDays - 1n) % 720n) + 720n) % 720n) + 1;
  return {
    sourceSection: 'jicheng.697.ancestor_year_term_and_698.recipe',
    heavenCount,
    earthCount: mod(heavenCount - 1, 72) + 1,
    humanCount: mod(heavenCount - 1, 12) + 1,
    fractionalDayNumerator: (
      ((totalNumerator % denominator) + denominator) %
      denominator
    ).toString(),
    sourceDisagreement: 'printed_698_188_44_8_differs_from_literal_189_45_9',
    ledger: {
      ancestorFen: ancestor.toString(),
      yearFen: yearFen.toString(),
      termNumerator: termNumerator.toString(),
      elapsedDayFen: dayFen.toString(),
      totalNumerator: totalNumerator.toString(),
      denominator: denominator.toString(),
      wholeDays: wholeDays.toString(),
    },
    calendarPolicy: 'classical_equal_term_numbers_with_L0_exact_boundary_and_calendar_day_count',
  };
}
function civilDaySerial(utc: number, time: CanonicalTimeContext) {
  if (time.policy.useTrueSolarTime)
    return Math.floor(
      (utc + time.observer.longitudeDeg * 240000 + computeEquationOfTimeSeconds(utc) * 1000) /
        86400000,
    );
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: time.ianaTimeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date(utc));
  const number = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  const date = new Date(0);
  date.setUTCFullYear(number('year'), number('month') - 1, number('day'));
  return Math.floor(date.getTime() / 86400000);
}
export function accumulateRendaoTime(
  time: CanonicalTimeContext,
  epoch: RendaoEpoch = DEFAULT_RENDAO_EPOCH,
) {
  const term = time.solarTerms.currentTerm;
  const ordinal = mod(term.termIndex - 23, 24) || 24;
  const elapsed =
    civilDaySerial(time.utcEpochMs, time) -
    civilDaySerial(time.solarTerms.currentTermStartUtcMs, time);
  // The year refers to the L0 configured year pillar; use its nearby matching CE year.
  const ce = time.effectiveSolarDate.year;
  const year = ce - mod(mod(ce - 4, 60) - time.pillars.year.ganzhiIndex, 60);
  return {
    ...accumulateRendao(year, ordinal, elapsed, epoch),
    termCode: term.code,
    termStartUtcMs: time.solarTerms.currentTermStartUtcMs,
    elapsedCalendarDays: elapsed,
    epoch,
  };
}

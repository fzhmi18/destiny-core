import type { ZiHourSplitMode } from '../types/index.js';

/**
 * Early/Late Zi-Hour (早晚子时) & 12-Shichen boundary resolution policy.
 *
 * All calculations operate on an effective local solar/standard day-clock:
 * - split_early_late_23:
 *   23:00:00..23:59:59 is Late Zi (晚子时): Day pillar remains CURRENT day,
 *   Hour stem is derived from NEXT day's stem (or classic Five-Rat rule on next day's midnight Zi),
 *   and isLateZiHour = true.
 *   00:00:00..00:59:59 is Early Zi (早子时): Day pillar is CURRENT day (already rolled at 00:00),
 *   Hour pillar is Zi of current day.
 * - roll_day_at_23:
 *   23:00:00 immediately rolls Day pillar to NEXT day, Hour pillar is Zi of next day.
 * - roll_day_at_00:
 *   Day pillar rolls strictly at 00:00:00; 23:00..23:59 uses current day's stem for Five-Rat Zi hour.
 */

export interface ZiHourEvaluation {
  /** Offset applied to the civil midnight-based calendar date for Day Pillar: 0 or +1 */
  readonly dayPillarDateOffsetDays: 0 | 1;
  /** Offset applied to the civil midnight-based calendar date for Hour Stem (Five-Rat rule): 0 or +1 */
  readonly hourStemDateOffsetDays: 0 | 1;
  /** Earthly branch index of the hour: 0 (Zi) .. 11 (Hai) */
  readonly hourBranchIndex: number;
  /** True iff local clock is in [23:00, 24:00) */
  readonly isLateZiWindow: boolean;
  /** Seconds to the nearest Shichen or midnight rollover boundary */
  readonly secondsToNearestHourBoundary: number;
  /** Seconds specifically to 23:00 or 00:00 Zi-day rollover boundary (null if > 3600s away) */
  readonly secondsToZiRolloverBoundary: number | null;
}

export type ZiHourPolicyInput = ZiHourSplitMode | 'same_day_split' | 'next_day';

/** Normalizes shorthand aliases ('same_day_split' | 'next_day') into canonical ZiHourSplitMode */
export function normalizeZiHourMode(mode: ZiHourPolicyInput): ZiHourSplitMode {
  if (mode === 'same_day_split') {
    return 'split_early_late_23';
  }
  if (mode === 'next_day') {
    return 'roll_day_at_23';
  }
  return mode;
}

/** Evaluates hour branch and early/late Zi day-pillar policy from seconds-since-local-midnight [0, 86400) */
export function evaluateZiHourPolicy(
  secondsSinceMidnight: number,
  rawMode: ZiHourPolicyInput,
): ZiHourEvaluation {
  const mode = normalizeZiHourMode(rawMode);
  const sec = ((secondsSinceMidnight % 86400) + 86400) % 86400;

  // Shichen boundaries occur at 01:00 (3600), 03:00 (10800), ..., 23:00 (82800), plus 00:00 (0 / 86400)
  let hourBranchIndex: number;
  if (sec >= 82800 || sec < 3600) {
    hourBranchIndex = 0; // Zi
  } else {
    hourBranchIndex = Math.floor((sec + 3600) / 7200);
  }

  const isLateZiWindow = sec >= 82800;

  // Compute distance to nearest 2-hour Shichen transition or midnight (00:00)
  const boundaries = [
    0, 3600, 10800, 18000, 25200, 32400, 39600, 46800, 54000, 61200, 68400, 75600, 82800, 86400,
  ];
  let minDist = 86400;
  for (const b of boundaries) {
    const d = Math.abs(sec - b);
    if (d < minDist) {
      minDist = d;
    }
  }

  const dist23 = Math.abs(sec - 82800);
  const dist00 = Math.min(sec, 86400 - sec);
  const ziDist = Math.min(dist23, dist00);
  const secondsToZiRolloverBoundary = ziDist <= 3600 ? ziDist : null;

  if (!isLateZiWindow) {
    return {
      dayPillarDateOffsetDays: 0,
      hourStemDateOffsetDays: 0,
      hourBranchIndex,
      isLateZiWindow: false,
      secondsToNearestHourBoundary: minDist,
      secondsToZiRolloverBoundary,
    };
  }

  switch (mode) {
    case 'split_early_late_23':
      return {
        dayPillarDateOffsetDays: 0,
        hourStemDateOffsetDays: 1,
        hourBranchIndex: 0,
        isLateZiWindow: true,
        secondsToNearestHourBoundary: minDist,
        secondsToZiRolloverBoundary,
      };
    case 'roll_day_at_23':
      return {
        dayPillarDateOffsetDays: 1,
        hourStemDateOffsetDays: 1,
        hourBranchIndex: 0,
        isLateZiWindow: true,
        secondsToNearestHourBoundary: minDist,
        secondsToZiRolloverBoundary,
      };
    case 'roll_day_at_00':
      return {
        dayPillarDateOffsetDays: 0,
        hourStemDateOffsetDays: 0,
        hourBranchIndex: 0,
        isLateZiWindow: true,
        secondsToNearestHourBoundary: minDist,
        secondsToZiRolloverBoundary,
      };
  }
}

/** Five-Rat Dun (五鼠遁): derives Hour Stem index [0..9] from Day Stem index [0..9] and Hour Branch [0..11] */
export function deriveHourStemFromDayStem(dayStemIndex: number, hourBranchIndex: number): number {
  const ds = ((dayStemIndex % 10) + 10) % 10;
  const hb = ((hourBranchIndex % 12) + 12) % 12;
  const ziHourStartStem = ((ds % 5) * 2) % 10;
  return (ziHourStartStem + hb) % 10;
}

/** Five-Tiger Dun (五虎遁): derives Month Stem index [0..9] from Year Stem index [0..9] and Month Branch [0..11] (Yin=2..Chou=1) */
export function deriveMonthStemFromYearStem(
  yearStemIndex: number,
  monthBranchIndex: number,
): number {
  const ys = ((yearStemIndex % 10) + 10) % 10;
  const mb = ((monthBranchIndex % 12) + 12) % 12;
  const yinMonthStartStem = (((ys % 5) + 1) * 2) % 10;
  const offsetFromYin = (mb - 2 + 12) % 12;
  return (yinMonthStartStem + offsetFromYin) % 10;
}

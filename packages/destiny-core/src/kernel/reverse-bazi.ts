import { DestinyValidationError } from '../types/errors.js';
import { SolarDay } from 'tyme4ts';
import type { ZiHourSplitMode } from '../types/index.js';
import {
  computeEquationOfTimeSeconds,
  findExactLichunUtcMs,
  findSolarTermInYearUtcMs,
  type SolarTermCode,
} from './astronomy-solar.js';
import { pillarFromGanzhiIndex } from './pillar-math.js';
import {
  deriveHourStemFromDayStem,
  deriveMonthStemFromYearStem,
  normalizeZiHourMode,
  type ZiHourPolicyInput,
} from './zi-hour-policy.js';

export interface BaziFourPillarsQuery {
  readonly yearGanzhiIndex: number;
  readonly monthGanzhiIndex: number;
  readonly dayGanzhiIndex: number;
  readonly hourGanzhiIndex: number;
}

export interface ReverseBaziOptions {
  readonly startYear: number;
  readonly endYear: number;
  readonly longitudeDeg?: number;
  readonly standardUtcOffsetMinutes?: number;
  readonly useTrueSolarTime?: boolean;
  readonly ziHourMode?: ZiHourPolicyInput;
}

export interface SolarTimeRangeMatch {
  readonly startUtcMs: number;
  readonly endUtcMs: number;
  readonly midpointUtcMs: number;
  readonly solarYear: number;
  readonly isLateZiWindow: boolean;
}

const MONTH_BRANCH_JIE_PAIR: Readonly<
  Record<number, readonly [SolarTermCode, SolarTermCode, 0 | 1]>
> = {
  2: ['lichun', 'jingzhe', 0],
  3: ['jingzhe', 'qingming', 0],
  4: ['qingming', 'lixia', 0],
  5: ['lixia', 'mangzhong', 0],
  6: ['mangzhong', 'xiaoshu', 0],
  7: ['xiaoshu', 'liqiu', 0],
  8: ['liqiu', 'bailu', 0],
  9: ['bailu', 'hanlu', 0],
  10: ['hanlu', 'lidong', 0],
  11: ['lidong', 'daxue', 0],
  0: ['daxue', 'xiaohan', 1],
  1: ['xiaohan', 'lichun', 0],
};

interface HourWindowSpec {
  readonly startSec: number;
  readonly endSec: number;
  readonly dayOffset: 0 | -1;
  readonly isLateZi: boolean;
}

function resolveMatchingHourWindows(
  dayStem: number,
  hourStem: number,
  hourBranch: number,
  ziMode: ZiHourSplitMode,
): readonly HourWindowSpec[] {
  if (hourBranch !== 0) {
    if (deriveHourStemFromDayStem(dayStem, hourBranch) !== hourStem) {
      return [];
    }
    const startSec = hourBranch * 7200 - 3600;
    return [{ startSec, endSec: startSec + 7200, dayOffset: 0, isLateZi: false }];
  }

  const windows: HourWindowSpec[] = [];
  const earlyZiMatches = deriveHourStemFromDayStem(dayStem, 0) === hourStem;
  if (earlyZiMatches) {
    windows.push({ startSec: 0, endSec: 3600, dayOffset: 0, isLateZi: false });
    if (ziMode === 'roll_day_at_23') {
      // Under roll_day_at_23, previous civil day 23:00..24:00 already rolled to this dayPillar
      windows.push({ startSec: 82800, endSec: 86400, dayOffset: -1, isLateZi: true });
    } else if (ziMode === 'roll_day_at_00') {
      windows.push({ startSec: 82800, endSec: 86400, dayOffset: 0, isLateZi: true });
    }
  }

  if (ziMode === 'split_early_late_23') {
    const nextDayStem = (dayStem + 1) % 10;
    if (deriveHourStemFromDayStem(nextDayStem, 0) === hourStem) {
      windows.push({ startSec: 82800, endSec: 86400, dayOffset: 0, isLateZi: true });
    }
  }
  return windows;
}

function resolveMonthJieBoundsUtc(solarYear: number, monthBranch: number): [number, number] {
  const pair = MONTH_BRANCH_JIE_PAIR[monthBranch];
  if (!pair) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      `Invalid month branch ${monthBranch}.`,
    );
  }
  const [startCode, endCode, endYearCarry] = pair;
  const startGregYear = monthBranch === 1 ? solarYear + 1 : solarYear;
  const endGregYear = monthBranch === 1 ? solarYear + 1 : solarYear + endYearCarry;
  return [
    findSolarTermInYearUtcMs(startGregYear, startCode),
    findSolarTermInYearUtcMs(endGregYear, endCode),
  ];
}

function localOffsetSecondsAt(
  approxUtcMs: number,
  useTrueSolar: boolean,
  lonDeg: number,
  stdOffMin: number,
): number {
  if (!useTrueSolar) {
    return stdOffMin * 60;
  }
  return lonDeg * 240 + computeEquationOfTimeSeconds(approxUtcMs);
}

function collectSolarYearMatches(params: {
  readonly solarYear: number;
  readonly monthBranchIndex: number;
  readonly dayGanzhiIndex: number;
  readonly hourWindows: readonly HourWindowSpec[];
  readonly useTrueSolar: boolean;
  readonly lonDeg: number;
  readonly stdOffMin: number;
}): SolarTimeRangeMatch[] {
  const yearStartUtc = findExactLichunUtcMs(params.solarYear);
  const yearEndUtc = findExactLichunUtcMs(params.solarYear + 1);
  const [mStartRaw, mEndRaw] = resolveMonthJieBoundsUtc(params.solarYear, params.monthBranchIndex);
  const activeStartUtc = Math.max(yearStartUtc, mStartRaw);
  const activeEndUtc = Math.min(yearEndUtc, mEndRaw);

  const scanStartDate = new Date(activeStartUtc - 2 * 86400000);
  let cursorDay = SolarDay.fromYmd(
    scanStartDate.getUTCFullYear(),
    scanStartDate.getUTCMonth() + 1,
    scanStartDate.getUTCDate(),
  );
  const totalDays = Math.ceil((activeEndUtc - activeStartUtc) / 86400000) + 5;
  const out: SolarTimeRangeMatch[] = [];

  for (let i = 0; i < totalDays; i += 1) {
    if (cursorDay.getSixtyCycleDay().getSixtyCycle().getIndex() === params.dayGanzhiIndex) {
      for (const hw of params.hourWindows) {
        const civilDay = cursorDay.next(hw.dayOffset);
        const midnightAsUtc = Date.UTC(
          civilDay.getYear(),
          civilDay.getMonth() - 1,
          civilDay.getDay(),
        );
        const approxMid =
          midnightAsUtc + ((hw.startSec + hw.endSec) / 2) * 1000 - params.lonDeg * 240000;
        const offSec = localOffsetSecondsAt(
          approxMid,
          params.useTrueSolar,
          params.lonDeg,
          params.stdOffMin,
        );
        const wStartUtc = Math.max(activeStartUtc, midnightAsUtc + (hw.startSec - offSec) * 1000);
        const wEndUtc = Math.min(activeEndUtc, midnightAsUtc + (hw.endSec - offSec) * 1000);
        if (wEndUtc > wStartUtc) {
          out.push({
            startUtcMs: Math.round(wStartUtc),
            endUtcMs: Math.round(wEndUtc),
            midpointUtcMs: Math.round((wStartUtc + wEndUtc) / 2),
            solarYear: params.solarYear,
            isLateZiWindow: hw.isLateZi,
          });
        }
      }
    }
    cursorDay = cursorDay.next(1);
  }
  return out;
}

/**
 * Reverses BaZi Four Pillars back to all astronomically valid UTC solar time intervals
 * within `[startYear, endYear]`. Returns `[]` immediately for algebraically impossible pillars.
 */
export function reverseBaziToSolarRanges(
  query: BaziFourPillarsQuery,
  options: ReverseBaziOptions,
): readonly SolarTimeRangeMatch[] {
  if (options.endYear < options.startYear) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'endYear must be >= startYear.');
  }
  const yP = pillarFromGanzhiIndex(query.yearGanzhiIndex);
  const mP = pillarFromGanzhiIndex(query.monthGanzhiIndex);
  const dP = pillarFromGanzhiIndex(query.dayGanzhiIndex);
  const hP = pillarFromGanzhiIndex(query.hourGanzhiIndex);

  if (deriveMonthStemFromYearStem(yP.stemIndex, mP.branchIndex) !== mP.stemIndex) {
    return [];
  }

  const ziMode = normalizeZiHourMode(options.ziHourMode ?? 'split_early_late_23');
  const hourWindows = resolveMatchingHourWindows(
    dP.stemIndex,
    hP.stemIndex,
    hP.branchIndex,
    ziMode,
  );
  if (hourWindows.length === 0) {
    return [];
  }

  const useTrueSolar = options.useTrueSolarTime ?? true;
  const lonDeg = options.longitudeDeg ?? 120;
  const stdOffMin = options.standardUtcOffsetMinutes ?? 480;
  const matches: SolarTimeRangeMatch[] = [];

  for (let solarYear = options.startYear; solarYear <= options.endYear; solarYear += 1) {
    if ((((solarYear - 1984) % 60) + 60) % 60 !== yP.ganzhiIndex) {
      continue;
    }
    matches.push(
      ...collectSolarYearMatches({
        solarYear,
        monthBranchIndex: mP.branchIndex,
        dayGanzhiIndex: dP.ganzhiIndex,
        hourWindows,
        useTrueSolar,
        lonDeg,
        stdOffMin,
      }),
    );
  }

  return matches.sort((a, b) => a.startUtcMs - b.startUtcMs);
}

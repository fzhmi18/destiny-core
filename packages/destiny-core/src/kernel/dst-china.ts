/**
 * Historical China Daylight Saving Time (Republican 1919, 1940-1949 & PRC 1986-1991)
 * and Isomorphic IANA Timezone Resolver.
 * Guarantees identical civil-to-UTC resolution regardless of host OS timezone (`TZ`).
 */

import {
  assertValidCivilParts,
  civilPartsToUtcMs,
  InvalidCalendarDateError,
} from './input-validation.js';

export interface ChinaDstSeason {
  readonly label: string;
  readonly startYear: number;
  readonly endYear: number;
  /** UTC epoch ms when clocks jumped forward CST (UTC+8) -> CDT (UTC+9) */
  readonly startUtcMs: number;
  /** UTC epoch ms when clocks fell back CDT (UTC+9) -> CST (UTC+8) */
  readonly endUtcMs: number;
}

/** Verified Republican China (1919, 1940-1949) DST transitions aligned with IANA Asia/Shanghai */
export const CHINA_REPUBLICAN_DST_SEASONS: readonly ChinaDstSeason[] = [
  {
    label: 'ROC-1919',
    startYear: 1919,
    endYear: 1919,
    startUtcMs: Date.parse('1919-04-12T16:00:00.000Z'),
    endUtcMs: Date.parse('1919-09-30T15:00:00.000Z'),
  },
  {
    label: 'ROC-1940',
    startYear: 1940,
    endYear: 1940,
    startUtcMs: Date.parse('1940-05-31T16:00:00.000Z'),
    endUtcMs: Date.parse('1940-10-12T15:00:00.000Z'),
  },
  {
    label: 'ROC-1941',
    startYear: 1941,
    endYear: 1941,
    startUtcMs: Date.parse('1941-03-14T16:00:00.000Z'),
    endUtcMs: Date.parse('1941-11-01T15:00:00.000Z'),
  },
  {
    label: 'ROC-1942-1945',
    startYear: 1942,
    endYear: 1945,
    startUtcMs: Date.parse('1942-01-30T16:00:00.000Z'),
    endUtcMs: Date.parse('1945-09-01T15:00:00.000Z'),
  },
  {
    label: 'ROC-1946',
    startYear: 1946,
    endYear: 1946,
    startUtcMs: Date.parse('1946-05-14T16:00:00.000Z'),
    endUtcMs: Date.parse('1946-09-30T15:00:00.000Z'),
  },
  {
    label: 'ROC-1947',
    startYear: 1947,
    endYear: 1947,
    startUtcMs: Date.parse('1947-04-14T16:00:00.000Z'),
    endUtcMs: Date.parse('1947-10-31T15:00:00.000Z'),
  },
  {
    label: 'ROC-1948',
    startYear: 1948,
    endYear: 1948,
    startUtcMs: Date.parse('1948-04-30T16:00:00.000Z'),
    endUtcMs: Date.parse('1948-09-30T15:00:00.000Z'),
  },
  {
    label: 'ROC-1949',
    startYear: 1949,
    endYear: 1949,
    startUtcMs: Date.parse('1949-04-30T16:00:00.000Z'),
    endUtcMs: Date.parse('1949-05-27T15:00:00.000Z'),
  },
] as const;

/** Verified State Council & IANA tzdata transitions for Mainland China (1986-1991) */
export const CHINA_DST_SEASONS_1986_1991: readonly ChinaDstSeason[] = [
  {
    label: 'PRC-1986',
    startYear: 1986,
    endYear: 1986,
    startUtcMs: Date.parse('1986-05-03T18:00:00.000Z'),
    endUtcMs: Date.parse('1986-09-13T17:00:00.000Z'),
  },
  {
    label: 'PRC-1987',
    startYear: 1987,
    endYear: 1987,
    startUtcMs: Date.parse('1987-04-11T18:00:00.000Z'),
    endUtcMs: Date.parse('1987-09-12T17:00:00.000Z'),
  },
  {
    label: 'PRC-1988',
    startYear: 1988,
    endYear: 1988,
    startUtcMs: Date.parse('1988-04-16T18:00:00.000Z'),
    endUtcMs: Date.parse('1988-09-10T17:00:00.000Z'),
  },
  {
    label: 'PRC-1989',
    startYear: 1989,
    endYear: 1989,
    startUtcMs: Date.parse('1989-04-15T18:00:00.000Z'),
    endUtcMs: Date.parse('1989-09-16T17:00:00.000Z'),
  },
  {
    label: 'PRC-1990',
    startYear: 1990,
    endYear: 1990,
    startUtcMs: Date.parse('1990-04-14T18:00:00.000Z'),
    endUtcMs: Date.parse('1990-09-15T17:00:00.000Z'),
  },
  {
    label: 'PRC-1991',
    startYear: 1991,
    endYear: 1991,
    startUtcMs: Date.parse('1991-04-13T18:00:00.000Z'),
    endUtcMs: Date.parse('1991-09-14T17:00:00.000Z'),
  },
] as const;

/** Wartime/inland ROC Executive Yuan national DST seasons (1945-1949) for Asia/Chongqing */
export const CHINA_INLAND_ROC_DST_SEASONS: readonly ChinaDstSeason[] = [
  {
    label: 'ROC-INLAND-1945',
    startYear: 1945,
    endYear: 1945,
    startUtcMs: Date.parse('1945-04-30T16:00:00.000Z'),
    endUtcMs: Date.parse('1945-09-30T15:00:00.000Z'),
  },
  {
    label: 'ROC-INLAND-1946',
    startYear: 1946,
    endYear: 1946,
    startUtcMs: Date.parse('1946-05-14T16:00:00.000Z'),
    endUtcMs: Date.parse('1946-09-30T15:00:00.000Z'),
  },
  {
    label: 'ROC-INLAND-1947',
    startYear: 1947,
    endYear: 1947,
    startUtcMs: Date.parse('1947-04-14T16:00:00.000Z'),
    endUtcMs: Date.parse('1947-10-31T15:00:00.000Z'),
  },
  {
    label: 'ROC-INLAND-1948',
    startYear: 1948,
    endYear: 1948,
    startUtcMs: Date.parse('1948-04-30T16:00:00.000Z'),
    endUtcMs: Date.parse('1948-09-30T15:00:00.000Z'),
  },
  {
    label: 'ROC-INLAND-1949',
    startYear: 1949,
    endYear: 1949,
    startUtcMs: Date.parse('1949-04-30T16:00:00.000Z'),
    endUtcMs: Date.parse('1949-09-30T15:00:00.000Z'),
  },
] as const;

const CHINA_MAINLAND_ZONES = new Set([
  'Asia/Shanghai',
  'Asia/Beijing',
  'Asia/Chongqing',
  'Asia/Harbin',
  'PRC',
]);

export interface CivilDateTimeParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
}

export interface CivilTimeResolution {
  readonly utcEpochMs: number;
  readonly standardUtcOffsetMinutes: number;
  readonly dstOffsetMinutes: number;
  readonly totalOffsetMinutes: number;
  readonly dstPolicySource: 'china_historical_table' | 'iana_tzdb' | 'explicit_offset';
  readonly nearDstTransitionSeconds: number | null;
  readonly wasInSpringGap: boolean;
  readonly wasInAutumnFold: boolean;
}

/** Parses strict local ISO-like string "YYYY-MM-DDTHH:mm[:ss]" without offset */
export function parseLocalIsoParts(localIso: string): CivilDateTimeParts {
  if (typeof localIso !== 'string') {
    throw new InvalidCalendarDateError(
      'Invalid local ISO datetime: expected string "YYYY-MM-DDTHH:mm:ss".',
    );
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(localIso.trim());
  if (!m) {
    throw new InvalidCalendarDateError(
      `Invalid local ISO datetime "${localIso}". Expected "YYYY-MM-DDTHH:mm:ss".`,
    );
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = m[6] !== undefined ? Number(m[6]) : 0;

  const parts = { year, month, day, hour, minute, second };
  assertValidCivilParts(parts);
  return parts;
}

/** Returns IANA offset in minutes (East positive) at a given UTC epoch ms using Intl */
export function getIanaOffsetMinutesAtUtc(utcMs: number, ianaTimeZone: string): number {
  const normalizedZone = ianaTimeZone === 'Asia/Beijing' ? 'Asia/Shanghai' : ianaTimeZone;
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: normalizedZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = dtf.formatToParts(new Date(utcMs));
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = Number(p.value);
    }
  }
  const rawHour = map['hour'] ?? 0;
  const hour = rawHour === 24 ? 0 : rawHour;
  const asUtc = Date.UTC(
    map['year'] ?? 1970,
    (map['month'] ?? 1) - 1,
    map['day'] ?? 1,
    hour,
    map['minute'] ?? 0,
    map['second'] ?? 0,
  );
  return Math.round((asUtc - utcMs) / 60000);
}

function nearestTransitionDistanceSec(utcMs: number, season: ChinaDstSeason): number {
  const dStart = Math.abs(utcMs - season.startUtcMs) / 1000;
  const dEnd = Math.abs(utcMs - season.endUtcMs) / 1000;
  return Math.min(dStart, dEnd);
}

function findChinaDstSeason(year: number, ianaTimeZone: string): ChinaDstSeason | undefined {
  const prc = CHINA_DST_SEASONS_1986_1991.find((s) => year >= s.startYear && year <= s.endYear);
  if (prc) {
    return prc;
  }
  const rocTable =
    ianaTimeZone === 'Asia/Chongqing' && year >= 1945 && year <= 1949
      ? CHINA_INLAND_ROC_DST_SEASONS
      : CHINA_REPUBLICAN_DST_SEASONS;
  return rocTable.find((s) => year >= s.startYear && year <= s.endYear);
}

function buildChinaResolution(params: {
  utcEpochMs: number;
  stdOffset: number;
  isDst: boolean;
  nearSec: number | null;
  gap?: boolean;
  fold?: boolean;
}): CivilTimeResolution {
  return {
    utcEpochMs: params.utcEpochMs,
    standardUtcOffsetMinutes: params.stdOffset,
    dstOffsetMinutes: params.isDst ? 60 : 0,
    totalOffsetMinutes: params.isDst ? params.stdOffset + 60 : params.stdOffset,
    dstPolicySource: 'china_historical_table',
    nearDstTransitionSeconds: params.nearSec,
    wasInSpringGap: Boolean(params.gap),
    wasInAutumnFold: Boolean(params.fold),
  };
}

function resolveChinaTableCivilTime(
  wallAsUtcMs: number,
  season: ChinaDstSeason | undefined,
  stdOffset: number,
  foldPref: 'earlier' | 'later',
): CivilTimeResolution {
  if (!season) {
    return buildChinaResolution({
      utcEpochMs: wallAsUtcMs - stdOffset * 60000,
      stdOffset,
      isDst: false,
      nearSec: null,
    });
  }

  const candStdUtc = wallAsUtcMs - stdOffset * 60000;
  const candDstUtc = wallAsUtcMs - (stdOffset + 60) * 60000;
  if (candStdUtc >= season.startUtcMs && candStdUtc < season.startUtcMs + 3600000) {
    return buildChinaResolution({
      utcEpochMs: candStdUtc,
      stdOffset,
      isDst: true,
      nearSec: nearestTransitionDistanceSec(candStdUtc, season),
      gap: true,
    });
  }

  const dstValid = candDstUtc >= season.startUtcMs && candDstUtc < season.endUtcMs;
  const stdValid = candStdUtc < season.startUtcMs || candStdUtc >= season.endUtcMs;
  if (dstValid && stdValid) {
    const chosenDst = foldPref === 'earlier';
    const chosenUtc = chosenDst ? candDstUtc : candStdUtc;
    return buildChinaResolution({
      utcEpochMs: chosenUtc,
      stdOffset,
      isDst: chosenDst,
      nearSec: nearestTransitionDistanceSec(chosenUtc, season),
      fold: true,
    });
  }

  const chosenUtc = dstValid ? candDstUtc : candStdUtc;
  return buildChinaResolution({
    utcEpochMs: chosenUtc,
    stdOffset,
    isDst: dstValid,
    nearSec: nearestTransitionDistanceSec(chosenUtc, season),
  });
}

function resolveGlobalIanaCivilTime(
  parts: CivilDateTimeParts,
  wallAsUtcMs: number,
  ianaTimeZone: string,
  foldPref: 'earlier' | 'later',
): CivilTimeResolution {
  const stdOffset = Math.min(
    getIanaOffsetMinutesAtUtc(Date.UTC(parts.year, 0, 15, 12, 0, 0), ianaTimeZone),
    getIanaOffsetMinutesAtUtc(Date.UTC(parts.year, 6, 15, 12, 0, 0), ianaTimeZone),
  );
  const guess0 = wallAsUtcMs - stdOffset * 60000;
  const offBefore = getIanaOffsetMinutesAtUtc(guess0 - 7200000, ianaTimeZone);
  const offAfter = getIanaOffsetMinutesAtUtc(guess0 + 7200000, ianaTimeZone);

  const highOff = Math.max(offBefore, offAfter);
  const lowOff = Math.min(offBefore, offAfter);
  const candHigh = wallAsUtcMs - highOff * 60000;
  const candLow = wallAsUtcMs - lowOff * 60000;
  const validHigh = getIanaOffsetMinutesAtUtc(candHigh, ianaTimeZone) === highOff;
  const validLow = getIanaOffsetMinutesAtUtc(candLow, ianaTimeZone) === lowOff;

  let chosenUtc = candLow;
  let wasInSpringGap = false;
  let wasInAutumnFold = false;

  if (validHigh && validLow && candHigh !== candLow) {
    wasInAutumnFold = true;
    // Earlier UTC instant in an autumn fold corresponds to the higher (DST) offset
    chosenUtc = foldPref === 'earlier' ? candHigh : candLow;
  } else if (validHigh) {
    chosenUtc = candHigh;
  } else if (!validLow) {
    wasInSpringGap = true;
    chosenUtc = wallAsUtcMs - offBefore * 60000;
  }

  const finalOffset = wasInSpringGap
    ? offAfter
    : getIanaOffsetMinutesAtUtc(chosenUtc, ianaTimeZone);
  return {
    utcEpochMs: chosenUtc,
    standardUtcOffsetMinutes: stdOffset,
    dstOffsetMinutes: Math.max(0, finalOffset - stdOffset),
    totalOffsetMinutes: finalOffset,
    dstPolicySource: 'iana_tzdb',
    nearDstTransitionSeconds: offBefore !== offAfter ? 0 : null,
    wasInSpringGap,
    wasInAutumnFold,
  };
}

/** Resolves civil wall-clock time to exact UTC epoch with China ROC/PRC DST & IANA fallback */
export function resolveCivilTimeToUtc(params: {
  readonly parts: CivilDateTimeParts;
  readonly ianaTimeZone: string;
  readonly explicitUtcOffsetMinutes?: number;
  readonly disambiguateFold?: 'earlier' | 'later';
  readonly disableChinaDst?: boolean;
}): CivilTimeResolution {
  const { parts, ianaTimeZone } = params;
  const foldPref = params.disambiguateFold ?? 'earlier';
  assertValidCivilParts(parts);
  const wallAsUtcMs = civilPartsToUtcMs(parts);

  if (params.explicitUtcOffsetMinutes !== undefined) {
    return {
      utcEpochMs: wallAsUtcMs - params.explicitUtcOffsetMinutes * 60000,
      standardUtcOffsetMinutes: params.explicitUtcOffsetMinutes,
      dstOffsetMinutes: 0,
      totalOffsetMinutes: params.explicitUtcOffsetMinutes,
      dstPolicySource: 'explicit_offset',
      nearDstTransitionSeconds: null,
      wasInSpringGap: false,
      wasInAutumnFold: false,
    };
  }

  if (CHINA_MAINLAND_ZONES.has(ianaTimeZone) && parts.year >= 1912) {
    const stdOffset = ianaTimeZone === 'Asia/Chongqing' && parts.year < 1949 ? 420 : 480;
    const season = params.disableChinaDst
      ? undefined
      : findChinaDstSeason(parts.year, ianaTimeZone);
    return resolveChinaTableCivilTime(wallAsUtcMs, season, stdOffset, foldPref);
  }

  return resolveGlobalIanaCivilTime(parts, wallAsUtcMs, ianaTimeZone, foldPref);
}

import { DestinyValidationError } from '../types/errors.js';
import {
  Body,
  Equator,
  Horizon,
  HourAngle,
  Observer,
  SearchRiseSet,
  SearchSunLongitude,
  SunPosition,
} from 'astronomy-engine';

export type SolarTermCode =
  | 'xiaohan'
  | 'dahan'
  | 'lichun'
  | 'yushui'
  | 'jingzhe'
  | 'chunfen'
  | 'qingming'
  | 'guyu'
  | 'lixia'
  | 'xiaoman'
  | 'mangzhong'
  | 'xiazhi'
  | 'xiaoshu'
  | 'dashu'
  | 'liqiu'
  | 'chushu'
  | 'bailu'
  | 'qiufen'
  | 'hanlu'
  | 'shuangjiang'
  | 'lidong'
  | 'xiaoxue'
  | 'daxue'
  | 'dongzhi';

export interface SolarTermDescriptor {
  readonly termIndex: number;
  readonly code: SolarTermCode;
  readonly longitudeDeg: number;
  readonly isJie: boolean;
  readonly monthBranchIndex: number;
}

export const SOLAR_TERMS_24: readonly SolarTermDescriptor[] = [
  { termIndex: 0, code: 'xiaohan', longitudeDeg: 285, isJie: true, monthBranchIndex: 1 },
  { termIndex: 1, code: 'dahan', longitudeDeg: 300, isJie: false, monthBranchIndex: 1 },
  { termIndex: 2, code: 'lichun', longitudeDeg: 315, isJie: true, monthBranchIndex: 2 },
  { termIndex: 3, code: 'yushui', longitudeDeg: 330, isJie: false, monthBranchIndex: 2 },
  { termIndex: 4, code: 'jingzhe', longitudeDeg: 345, isJie: true, monthBranchIndex: 3 },
  { termIndex: 5, code: 'chunfen', longitudeDeg: 0, isJie: false, monthBranchIndex: 3 },
  { termIndex: 6, code: 'qingming', longitudeDeg: 15, isJie: true, monthBranchIndex: 4 },
  { termIndex: 7, code: 'guyu', longitudeDeg: 30, isJie: false, monthBranchIndex: 4 },
  { termIndex: 8, code: 'lixia', longitudeDeg: 45, isJie: true, monthBranchIndex: 5 },
  { termIndex: 9, code: 'xiaoman', longitudeDeg: 60, isJie: false, monthBranchIndex: 5 },
  { termIndex: 10, code: 'mangzhong', longitudeDeg: 75, isJie: true, monthBranchIndex: 6 },
  { termIndex: 11, code: 'xiazhi', longitudeDeg: 90, isJie: false, monthBranchIndex: 6 },
  { termIndex: 12, code: 'xiaoshu', longitudeDeg: 105, isJie: true, monthBranchIndex: 7 },
  { termIndex: 13, code: 'dashu', longitudeDeg: 120, isJie: false, monthBranchIndex: 7 },
  { termIndex: 14, code: 'liqiu', longitudeDeg: 135, isJie: true, monthBranchIndex: 8 },
  { termIndex: 15, code: 'chushu', longitudeDeg: 150, isJie: false, monthBranchIndex: 8 },
  { termIndex: 16, code: 'bailu', longitudeDeg: 165, isJie: true, monthBranchIndex: 9 },
  { termIndex: 17, code: 'qiufen', longitudeDeg: 180, isJie: false, monthBranchIndex: 9 },
  { termIndex: 18, code: 'hanlu', longitudeDeg: 195, isJie: true, monthBranchIndex: 10 },
  { termIndex: 19, code: 'shuangjiang', longitudeDeg: 210, isJie: false, monthBranchIndex: 10 },
  { termIndex: 20, code: 'lidong', longitudeDeg: 225, isJie: true, monthBranchIndex: 11 },
  { termIndex: 21, code: 'xiaoxue', longitudeDeg: 240, isJie: false, monthBranchIndex: 11 },
  { termIndex: 22, code: 'daxue', longitudeDeg: 255, isJie: true, monthBranchIndex: 0 },
  { termIndex: 23, code: 'dongzhi', longitudeDeg: 270, isJie: false, monthBranchIndex: 0 },
] as const;

const OBS_GREENWICH = new Observer(0, 0, 0);

function findTermByLongitude(lonDeg: number): SolarTermDescriptor {
  const norm = ((Math.round(lonDeg) % 360) + 360) % 360;
  const found = SOLAR_TERMS_24.find((t) => t.longitudeDeg === norm);
  if (!found) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      `No solar term mapped at ecliptic longitude ${norm}.`,
    );
  }
  return found;
}

/** Returns apparent geocentric solar ecliptic longitude [0, 360) of date */
export function computeSolarEclipticLongitudeDeg(utcMs: number): number {
  const pos = SunPosition(new Date(utcMs));
  return ((pos.elon % 360) + 360) % 360;
}

/**
 * Da Liu Ren Moon General (月将) earthly branch index [0..11] derived from true solar longitude.
 * [300,330)->Zi(0), [330,360)->Hai(11), [0,30)->Xu(10), ..., [270,300)->Chou(1).
 */
export function deriveYuejiangBranchFromSolarLongitude(elonDeg: number): number {
  const norm = ((elonDeg % 360) + 360) % 360;
  const sector = Math.floor(((norm + 30) % 360) / 30);
  return (11 - sector + 12) % 12;
}

/**
 * Computes IAU Equation of Time in seconds (Apparent Solar Time minus Mean Solar Time)
 * at a given UTC epoch millisecond.
 */
export function computeEquationOfTimeSeconds(utcMs: number): number {
  const date = new Date(utcMs);
  const haHours = HourAngle(Body.Sun, date, OBS_GREENWICH);
  const apparentGreenwichHours = (haHours + 12) % 24;
  const dayMs = ((utcMs % 86400000) + 86400000) % 86400000;
  const meanGreenwichHours = dayMs / 3600000;
  let diffHours = apparentGreenwichHours - meanGreenwichHours;
  if (diffHours > 12) {
    diffHours -= 24;
  } else if (diffHours < -12) {
    diffHours += 24;
  }
  return diffHours * 3600;
}

/** Finds exact UTC timestamp when apparent Sun crosses `targetLongitudeDeg` near `approxUtcMs` */
export function searchExactSolarTermUtcMs(
  targetLongitudeDeg: number,
  searchStartUtcMs: number,
  limitDays: number,
): number {
  const hit = SearchSunLongitude(targetLongitudeDeg, new Date(searchStartUtcMs), limitDays);
  if (!hit) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      `Failed to locate solar longitude ${targetLongitudeDeg} within ${limitDays}d of ${new Date(searchStartUtcMs).toISOString()}.`,
    );
  }
  return hit.date.getTime();
}

/** Finds exact Lichun (315 deg) UTC epoch ms for a given Gregorian year */
export function findExactLichunUtcMs(gregorianYear: number): number {
  return searchExactSolarTermUtcMs(315, Date.UTC(gregorianYear, 0, 26, 0, 0, 0), 20);
}

/** Finds exact Solar Term UTC epoch ms by term code for a given Gregorian year */
export function findSolarTermInYearUtcMs(gregorianYear: number, code: SolarTermCode): number {
  const meta = SOLAR_TERMS_24.find((t) => t.code === code);
  if (!meta) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', `Unknown SolarTermCode "${code}".`);
  }
  // Approximate day-of-year from ecliptic longitude (Chunfen 0 deg ~ March 20 = day 79)
  const degFromChunfen = ((meta.longitudeDeg % 360) + 360) % 360;
  let approxDayOfYear = 79 + (degFromChunfen / 360) * 365.2422;
  if (
    meta.code === 'xiaohan' ||
    meta.code === 'dahan' ||
    meta.code === 'lichun' ||
    meta.code === 'yushui' ||
    meta.code === 'jingzhe'
  ) {
    approxDayOfYear -= 365.2422;
  }
  const searchStart = Date.UTC(gregorianYear, 0, 1) + (approxDayOfYear - 10) * 86400000;
  return searchExactSolarTermUtcMs(meta.longitudeDeg, searchStart, 22);
}

export interface SolarTermContext {
  readonly solarApparentLongitudeDeg: number;
  readonly yuejiangBranchIndex: number;
  readonly currentTerm: SolarTermDescriptor;
  readonly nextTerm: SolarTermDescriptor;
  readonly currentTermStartUtcMs: number;
  readonly nextTermStartUtcMs: number;
  readonly secondsSinceCurrentTerm: number;
  readonly secondsToNextTerm: number;
  readonly currentMonthJie: SolarTermDescriptor;
  readonly nextMonthJie: SolarTermDescriptor;
  readonly monthJieStartUtcMs: number;
  readonly nextMonthJieStartUtcMs: number;
  readonly daysSinceMonthJie: number;
  readonly daysUntilNextMonthJie: number;
}

/** Resolves exact 24-Jieqi interval, Month-Jie elapsed days, and true solar longitude at `utcMs` */
export function resolveSolarTermContext(utcMs: number): SolarTermContext {
  const elon = computeSolarEclipticLongitudeDeg(utcMs);
  const yuejiangBranchIndex = deriveYuejiangBranchFromSolarLongitude(elon);

  let curTermLon = (Math.floor(elon / 15) * 15) % 360;
  let degSinceCurTerm = (elon - curTermLon + 360) % 360;
  let currentTermStartUtcMs = searchExactSolarTermUtcMs(
    curTermLon,
    utcMs - (degSinceCurTerm + 3) * 86400000,
    degSinceCurTerm + 7,
  );
  if (utcMs < currentTermStartUtcMs) {
    curTermLon = (curTermLon - 15 + 360) % 360;
    degSinceCurTerm = (elon - curTermLon + 360) % 360;
    currentTermStartUtcMs = searchExactSolarTermUtcMs(curTermLon, utcMs - 20 * 86400000, 22);
  }

  let nextTermLon = (curTermLon + 15) % 360;
  const degToNextTerm = (nextTermLon - elon + 360) % 360;
  let nextTermStartUtcMs = searchExactSolarTermUtcMs(
    nextTermLon,
    utcMs + Math.max(0, degToNextTerm - 3) * 86400000,
    degToNextTerm + 7,
  );
  if (utcMs >= nextTermStartUtcMs) {
    curTermLon = nextTermLon;
    currentTermStartUtcMs = nextTermStartUtcMs;
    nextTermLon = (curTermLon + 15) % 360;
    nextTermStartUtcMs = searchExactSolarTermUtcMs(nextTermLon, utcMs + 10 * 86400000, 10);
  }

  const currentTerm = findTermByLongitude(curTermLon);
  const nextTerm = findTermByLongitude(nextTermLon);
  const curJieLon = currentTerm.isJie ? curTermLon : (curTermLon - 15 + 360) % 360;
  const nextJieLon = (curJieLon + 30) % 360;
  const currentMonthJie = findTermByLongitude(curJieLon);
  const nextMonthJie = findTermByLongitude(nextJieLon);

  const degSinceJie = (elon - curJieLon + 360) % 360;
  const degToNextJie = (nextJieLon - elon + 360) % 360;

  const monthJieStartUtcMs = currentTerm.isJie
    ? currentTermStartUtcMs
    : searchExactSolarTermUtcMs(curJieLon, utcMs - (degSinceJie + 3) * 86400000, degSinceJie + 8);
  const nextMonthJieStartUtcMs = nextTerm.isJie
    ? nextTermStartUtcMs
    : searchExactSolarTermUtcMs(
        nextJieLon,
        utcMs + Math.max(0, degToNextJie - 3) * 86400000,
        degToNextJie + 8,
      );

  return {
    solarApparentLongitudeDeg: elon,
    yuejiangBranchIndex,
    currentTerm,
    nextTerm,
    currentTermStartUtcMs,
    nextTermStartUtcMs,
    secondsSinceCurrentTerm: Math.max(0, (utcMs - currentTermStartUtcMs) / 1000),
    secondsToNextTerm: Math.max(0, (nextTermStartUtcMs - utcMs) / 1000),
    currentMonthJie,
    nextMonthJie,
    monthJieStartUtcMs,
    nextMonthJieStartUtcMs,
    daysSinceMonthJie: Math.max(0, (utcMs - monthJieStartUtcMs) / 86400000),
    daysUntilNextMonthJie: Math.max(0, (nextMonthJieStartUtcMs - utcMs) / 86400000),
  };
}

export type PolarDayNightStatus = 'normal' | 'polar_day' | 'polar_night';

export interface DiurnalSolarEvents {
  readonly sunriseUtcMs: number | null;
  readonly sunsetUtcMs: number | null;
  readonly isDaytime: boolean;
  readonly sunAltitudeDeg: number;
  readonly polarStatus: PolarDayNightStatus;
}

/** Computes exact local sunrise, sunset, diurnal/nocturnal state, and polar status */
export function resolveDiurnalSolarEvents(params: {
  readonly utcMs: number;
  readonly latitudeDeg: number;
  readonly longitudeDeg: number;
  readonly elevationMeters?: number;
}): DiurnalSolarEvents {
  const clampedLat = Math.max(-89.9999, Math.min(89.9999, params.latitudeDeg));
  const observer = new Observer(clampedLat, params.longitudeDeg, params.elevationMeters ?? 0);
  const instant = new Date(params.utcMs);
  const eq = Equator(Body.Sun, instant, observer, true, true);
  const hor = Horizon(instant, observer, eq.ra, eq.dec, 'normal');

  const localMeanOffsetMs = params.longitudeDeg * 240000;
  const localDayIndex = Math.floor((params.utcMs + localMeanOffsetMs) / 86400000);
  const localMidnightUtcMs = localDayIndex * 86400000 - localMeanOffsetMs;
  const midnightDate = new Date(localMidnightUtcMs);

  const dayRise = SearchRiseSet(Body.Sun, observer, 1, midnightDate, 1.15);
  const daySet = SearchRiseSet(Body.Sun, observer, -1, midnightDate, 1.15);

  const prevRise = SearchRiseSet(Body.Sun, observer, 1, instant, -1.25);
  const prevSet = SearchRiseSet(Body.Sun, observer, -1, instant, -1.25);

  if (prevRise && prevSet) {
    const isDaytime = prevRise.date.getTime() > prevSet.date.getTime();
    return {
      sunriseUtcMs: dayRise ? dayRise.date.getTime() : prevRise.date.getTime(),
      sunsetUtcMs: daySet ? daySet.date.getTime() : prevSet.date.getTime(),
      isDaytime,
      sunAltitudeDeg: hor.altitude,
      polarStatus: 'normal',
    };
  }

  const isPolarDay = hor.altitude >= -0.2666;
  return {
    sunriseUtcMs: dayRise ? dayRise.date.getTime() : null,
    sunsetUtcMs: daySet ? daySet.date.getTime() : null,
    isDaytime: isPolarDay,
    sunAltitudeDeg: hor.altitude,
    polarStatus: isPolarDay ? 'polar_day' : 'polar_night',
  };
}

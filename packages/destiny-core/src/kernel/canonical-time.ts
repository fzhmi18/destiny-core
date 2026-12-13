import { SolarDay } from 'tyme4ts';
import {
  assertValidCivilParts,
  InvalidCalendarDateError,
  InvalidCoordinateError,
  resolveValidatedLunarDay,
} from './input-validation.js';
import type { ConfidenceLevel, YearPillarBoundary, ZiHourSplitMode } from '../types/index.js';
import { DEFAULT_ORTHODOX_PROFILE } from '../types/index.js';
import {
  computeEquationOfTimeSeconds,
  findExactLichunUtcMs,
  resolveDiurnalSolarEvents,
  resolveSolarTermContext,
} from './astronomy-solar.js';
import { detectBoundaryAlerts } from './boundary-window.js';
import {
  CANONICAL_TIME_BRAND,
  DoubleTimeCorrectionError,
  type CanonicalTimeContext,
  type CanonicalTimeInput,
  type LunarCalendarDate,
  type LunarInputParts,
  type TimePrecisionMode,
  type TrueSolarAudit,
} from './canonical-time.types.js';
import {
  parseLocalIsoParts,
  resolveCivilTimeToUtc,
  type CivilDateTimeParts,
  type CivilTimeResolution,
} from './dst-china.js';
import {
  buildCandidateHourSlices,
  ganzhiFromStemBranch,
  pillarFromGanzhiIndex,
  type CandidateHourSlice,
  type PillarIndices,
} from './pillar-math.js';
import {
  deriveHourStemFromDayStem,
  deriveMonthStemFromYearStem,
  evaluateZiHourPolicy,
  normalizeZiHourMode,
  type ZiHourEvaluation,
} from './zi-hour-policy.js';

export * from './canonical-time.types.js';
export type { CandidateHourSlice, PillarIndices };
export { ganzhiFromStemBranch, pillarFromGanzhiIndex };

export function isCanonicalTimeContext(value: unknown): value is CanonicalTimeContext {
  return (
    typeof value === 'object' &&
    value !== null &&
    CANONICAL_TIME_BRAND in value &&
    (value as Record<symbol, unknown>)[CANONICAL_TIME_BRAND] === true
  );
}

/** Guards downstream engines against re-applying true solar time on an immutable context */
export function guardNoSecondarySolarCorrection(ctx: CanonicalTimeContext): CanonicalTimeContext {
  if (!isCanonicalTimeContext(ctx) || !ctx.trueSolarAudit.immutableLock) {
    throw new DoubleTimeCorrectionError('Invalid or unlocked CanonicalTimeContext.');
  }
  return ctx;
}

function shichenRepresentativeTime(
  branchIdx: number,
  isLateZi: boolean,
): { hour: number; minute: number } {
  const b = ((branchIdx % 12) + 12) % 12;
  if (b === 0) {
    return isLateZi ? { hour: 23, minute: 30 } : { hour: 0, minute: 30 };
  }
  return { hour: b * 2, minute: 0 };
}

function resolveLunarToCivilParts(
  lunar: LunarInputParts,
  precision: TimePrecisionMode,
  knownBranch: number | undefined,
  isLateZi: boolean,
): CivilDateTimeParts {
  const solarDay = resolveValidatedLunarDay(lunar).getSolarDay();
  const rep =
    precision === 'shichen' && knownBranch !== undefined
      ? shichenRepresentativeTime(knownBranch, isLateZi)
      : { hour: lunar.hour ?? 12, minute: lunar.minute ?? 0 };
  return {
    year: solarDay.getYear(),
    month: solarDay.getMonth(),
    day: solarDay.getDay(),
    hour: rep.hour,
    minute: rep.minute,
    second: precision === 'exact' ? (lunar.second ?? 0) : 0,
  };
}

function normalizeCivilPartsFromInput(input: CanonicalTimeInput): CivilDateTimeParts {
  const precision = input.timePrecision ?? 'exact';
  if (input.calendar === 'lunar') {
    if (!input.lunar) {
      throw new InvalidCalendarDateError('Lunar calendar mode requires `lunar` input fields.');
    }
    return resolveLunarToCivilParts(
      input.lunar,
      precision,
      input.knownHourBranchIndex,
      Boolean(input.isLateZi),
    );
  }
  const base = input.civilParts ?? (input.localIso ? parseLocalIsoParts(input.localIso) : null);
  if (!base) {
    throw new InvalidCalendarDateError('Solar calendar mode requires `localIso` or `civilParts`.');
  }
  assertValidCivilParts(base);
  if (precision === 'shichen' && input.knownHourBranchIndex !== undefined) {
    const rep = shichenRepresentativeTime(input.knownHourBranchIndex, Boolean(input.isLateZi));
    return { ...base, hour: rep.hour, minute: rep.minute, second: 0 };
  }
  return precision === 'unknown_hour' ? { ...base, hour: 12, minute: 0, second: 0 } : base;
}

function extractVirtualDateAndSeconds(virtualEpochMs: number): {
  year: number;
  month: number;
  day: number;
  secondsSinceMidnight: number;
} {
  const d = new Date(virtualEpochMs);
  const secondsSinceMidnight =
    d.getUTCHours() * 3600 +
    d.getUTCMinutes() * 60 +
    d.getUTCSeconds() +
    d.getUTCMilliseconds() / 1000;
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    secondsSinceMidnight,
  };
}

function assertValidObserverAndInput(input: CanonicalTimeInput): void {
  if (!input || typeof input !== 'object') {
    throw new InvalidCalendarDateError('CanonicalTimeInput must be a non-null object.');
  }
  if (isCanonicalTimeContext(input as unknown)) {
    throw new DoubleTimeCorrectionError(
      'Cannot pass an already-resolved CanonicalTimeContext into resolveCanonicalTimeContext.',
    );
  }
  const latOk = Number.isFinite(input.latitudeDeg) && Math.abs(input.latitudeDeg) <= 90;
  if (!latOk) {
    throw new InvalidCoordinateError(
      `Invalid latitudeDeg ${input.latitudeDeg}. Must be in [-90, 90].`,
    );
  }
  const lonOk = Number.isFinite(input.longitudeDeg) && Math.abs(input.longitudeDeg) <= 180;
  if (!lonOk) {
    throw new InvalidCoordinateError(
      `Invalid longitudeDeg ${input.longitudeDeg}. Must be in [-180, 180].`,
    );
  }
}

interface NormalizedKernelPolicy {
  readonly useTrueSolarTime: boolean;
  readonly ziHourSplitMode: ZiHourSplitMode;
  readonly yearPillarBoundary: YearPillarBoundary;
  readonly boundaryWindowMinutes: number;
  readonly ianaTimeZone: string;
  readonly timePrecision: TimePrecisionMode;
}

function extractKernelPolicy(input: CanonicalTimeInput): NormalizedKernelPolicy {
  assertValidObserverAndInput(input);
  const profile = input.ruleProfile ?? DEFAULT_ORTHODOX_PROFILE;
  const useTrueSolarTime = input.useTrueSolarTime ?? profile.time.useTrueSolarTime;
  if (input.alreadyTrueSolarCorrected && useTrueSolarTime) {
    throw new DoubleTimeCorrectionError(
      'Input is marked `alreadyTrueSolarCorrected: true` while `useTrueSolarTime: true` is active.',
    );
  }
  return {
    useTrueSolarTime,
    ziHourSplitMode: normalizeZiHourMode(input.ziHourMode ?? profile.time.ziHourSplitMode),
    yearPillarBoundary: input.yearPillarBoundary ?? profile.time.yearPillarBoundary,
    boundaryWindowMinutes: input.boundaryWindowMinutes ?? profile.time.boundaryWindowMinutes,
    ianaTimeZone: input.ianaTimeZone ?? 'Asia/Shanghai',
    timePrecision: input.timePrecision ?? 'exact',
  };
}

function computeTrueSolarAudit(
  utcEpochMs: number,
  longitudeDeg: number,
  civil: CivilTimeResolution,
  useTrueSolarTime: boolean,
): TrueSolarAudit {
  const eotSeconds = computeEquationOfTimeSeconds(utcEpochMs);
  const dstCorrectionSeconds = -civil.dstOffsetMinutes * 60;
  const longitudeCorrectionSeconds = longitudeDeg * 240 - civil.standardUtcOffsetMinutes * 60;
  const effectiveSolarOffsetFromUtcSeconds = useTrueSolarTime
    ? longitudeDeg * 240 + eotSeconds
    : civil.standardUtcOffsetMinutes * 60;
  const totalShiftFromWallClockSeconds = useTrueSolarTime
    ? dstCorrectionSeconds + longitudeCorrectionSeconds + eotSeconds
    : dstCorrectionSeconds;

  return Object.freeze({
    applied: useTrueSolarTime,
    immutableLock: true,
    dstCorrectionSeconds,
    longitudeCorrectionSeconds,
    equationOfTimeSeconds: eotSeconds,
    totalShiftFromWallClockSeconds,
    effectiveSolarOffsetFromUtcSeconds,
  });
}

function computeFourPillars(params: {
  utcEpochMs: number;
  yearPillarBoundary: YearPillarBoundary;
  lunarYear: number;
  monthBranch: number;
  baseSolarDay: SolarDay;
  ziEvaluation: ZiHourEvaluation;
  hourKnown: boolean;
}): CanonicalTimeContext['pillars'] {
  const utcGregorianYear = new Date(params.utcEpochMs).getUTCFullYear();
  const lichunUtc = findExactLichunUtcMs(utcGregorianYear);
  const solarCycleYear = params.utcEpochMs >= lichunUtc ? utcGregorianYear : utcGregorianYear - 1;
  const yearForPillar =
    params.yearPillarBoundary === 'lichun_exact' ? solarCycleYear : params.lunarYear;
  const year = pillarFromGanzhiIndex(yearForPillar - 1984);

  const solarYearStem = (((solarCycleYear - 1984) % 10) + 10) % 10;
  const monthStem = deriveMonthStemFromYearStem(solarYearStem, params.monthBranch);
  const month = ganzhiFromStemBranch(monthStem, params.monthBranch);

  const daySolar = params.baseSolarDay.next(params.ziEvaluation.dayPillarDateOffsetDays);
  const day = pillarFromGanzhiIndex(daySolar.getSixtyCycleDay().getSixtyCycle().getIndex());

  if (!params.hourKnown) {
    return Object.freeze({
      year: Object.freeze(year),
      month: Object.freeze(month),
      day: Object.freeze(day),
      hour: null,
    });
  }
  const hourDaySolar = params.baseSolarDay.next(params.ziEvaluation.hourStemDateOffsetDays);
  const hourDayStem = hourDaySolar.getSixtyCycleDay().getSixtyCycle().getHeavenStem().getIndex();
  const hour = ganzhiFromStemBranch(
    deriveHourStemFromDayStem(hourDayStem, params.ziEvaluation.hourBranchIndex),
    params.ziEvaluation.hourBranchIndex,
  );
  return Object.freeze({
    year: Object.freeze(year),
    month: Object.freeze(month),
    day: Object.freeze(day),
    hour: Object.freeze(hour),
  });
}

function classifyTimeConfidence(
  precision: TimePrecisionMode,
  civil: CivilTimeResolution,
): ConfidenceLevel {
  if (precision === 'shichen') {
    return 'derived';
  }
  if (precision !== 'exact' || civil.wasInSpringGap || civil.wasInAutumnFold) {
    return 'heuristic';
  }
  return 'exact';
}

function extractLunarDate(baseSolarDay: SolarDay): LunarCalendarDate {
  const lunarDayObj = baseSolarDay.getLunarDay();
  const lunarMonthObj = lunarDayObj.getLunarMonth();
  return Object.freeze({
    lunarYear: lunarMonthObj.getYear(),
    lunarMonth: Math.abs(lunarMonthObj.getMonth()),
    isLeapMonth: lunarMonthObj.isLeap(),
    lunarDay: lunarDayObj.getDay(),
    lunarMonthDayCount: lunarMonthObj.getDayCount(),
  });
}

function buildObserverRecord(input: CanonicalTimeInput): CanonicalTimeContext['observer'] {
  return Object.freeze({
    latitudeDeg: input.latitudeDeg,
    longitudeDeg: input.longitudeDeg,
    elevationMeters: input.elevationMeters ?? 0,
  });
}

function assembleFrozenContext(params: {
  input: CanonicalTimeInput;
  pol: NormalizedKernelPolicy;
  civilResolution: CivilTimeResolution;
  trueSolarAudit: TrueSolarAudit;
  effectiveSolarDate: CanonicalTimeContext['effectiveSolarDate'];
  lunarDate: LunarCalendarDate;
  solarTerms: CanonicalTimeContext['solarTerms'];
  diurnal: CanonicalTimeContext['diurnal'];
  ziEvaluation: ZiHourEvaluation;
  pillars: CanonicalTimeContext['pillars'];
  candidateHourSlices: readonly CandidateHourSlice[];
}): CanonicalTimeContext {
  const { pol, civilResolution, solarTerms, effectiveSolarDate, ziEvaluation } = params;
  const boundaryAlerts = detectBoundaryAlerts({
    windowMinutes: pol.boundaryWindowMinutes,
    secondsToPrevJieqi: solarTerms.secondsSinceCurrentTerm,
    secondsToNextJieqi: solarTerms.secondsToNextTerm,
    secondsSinceEffectiveMidnight: effectiveSolarDate.secondsSinceMidnight,
    secondsToNearestHourBoundary: ziEvaluation.secondsToNearestHourBoundary,
    nearDstTransitionSeconds: civilResolution.nearDstTransitionSeconds,
    wasInSpringGap: civilResolution.wasInSpringGap,
    wasInAutumnFold: civilResolution.wasInAutumnFold,
  });

  return Object.freeze<CanonicalTimeContext>({
    [CANONICAL_TIME_BRAND]: true,
    utcEpochMs: civilResolution.utcEpochMs,
    ianaTimeZone: pol.ianaTimeZone,
    observer: buildObserverRecord(params.input),
    timePrecision: pol.timePrecision,
    hourKnown: pol.timePrecision !== 'unknown_hour',
    timeConfidence: classifyTimeConfidence(pol.timePrecision, civilResolution),
    policy: Object.freeze({
      useTrueSolarTime: pol.useTrueSolarTime,
      ziHourSplitMode: pol.ziHourSplitMode,
      yearPillarBoundary: pol.yearPillarBoundary,
      boundaryWindowMinutes: pol.boundaryWindowMinutes,
    }),
    civilResolution: Object.freeze(civilResolution),
    trueSolarAudit: params.trueSolarAudit,
    effectiveSolarDate: Object.freeze(effectiveSolarDate),
    lunarDate: params.lunarDate,
    solarTerms: Object.freeze(solarTerms),
    diurnal: Object.freeze(params.diurnal),
    ziEvaluation: Object.freeze(ziEvaluation),
    pillars: params.pillars,
    candidateHourSlices: Object.freeze(params.candidateHourSlices),
    boundaryAlerts: Object.freeze(boundaryAlerts),
    auditClauseKeys: Object.freeze(boundaryAlerts.map((a) => a.alternativeEffectSummaryKey)),
  });
}

export function resolveCanonicalTimeContext(input: CanonicalTimeInput): CanonicalTimeContext {
  const pol = extractKernelPolicy(input);
  const civilResolution = resolveCivilTimeToUtc({
    parts: normalizeCivilPartsFromInput(input),
    ianaTimeZone: pol.ianaTimeZone,
    ...(input.explicitUtcOffsetMinutes !== undefined
      ? { explicitUtcOffsetMinutes: input.explicitUtcOffsetMinutes }
      : {}),
    ...(input.disambiguateFold !== undefined ? { disambiguateFold: input.disambiguateFold } : {}),
    ...(input.disableChinaDst !== undefined ? { disableChinaDst: input.disableChinaDst } : {}),
  });

  const { utcEpochMs } = civilResolution;
  const trueSolarAudit = computeTrueSolarAudit(
    utcEpochMs,
    input.longitudeDeg,
    civilResolution,
    pol.useTrueSolarTime,
  );
  const effectiveSolarDate = extractVirtualDateAndSeconds(
    utcEpochMs + trueSolarAudit.effectiveSolarOffsetFromUtcSeconds * 1000,
  );
  const ziEvaluation = evaluateZiHourPolicy(
    effectiveSolarDate.secondsSinceMidnight,
    pol.ziHourSplitMode,
  );
  const baseSolarDay = SolarDay.fromYmd(
    effectiveSolarDate.year,
    effectiveSolarDate.month,
    effectiveSolarDate.day,
  );
  const lunarDate = extractLunarDate(baseSolarDay);
  const solarTerms = resolveSolarTermContext(utcEpochMs);
  const diurnal = resolveDiurnalSolarEvents({
    utcMs: utcEpochMs,
    latitudeDeg: input.latitudeDeg,
    longitudeDeg: input.longitudeDeg,
    ...(input.elevationMeters !== undefined ? { elevationMeters: input.elevationMeters } : {}),
  });
  const pillars = computeFourPillars({
    utcEpochMs,
    yearPillarBoundary: pol.yearPillarBoundary,
    lunarYear: lunarDate.lunarYear,
    monthBranch: solarTerms.currentMonthJie.monthBranchIndex,
    baseSolarDay,
    ziEvaluation,
    hourKnown: pol.timePrecision !== 'unknown_hour',
  });
  const candidateHourSlices = buildCandidateHourSlices({
    baseSolarDay,
    localMidnightUtcMs: utcEpochMs - effectiveSolarDate.secondsSinceMidnight * 1000,
    ziMode: pol.ziHourSplitMode,
    precision: pol.timePrecision,
    utcEpochMs,
    halfWidthMin: input.intervalHalfWidthMinutes ?? 120,
  });

  return assembleFrozenContext({
    input,
    pol,
    civilResolution,
    trueSolarAudit,
    effectiveSolarDate,
    lunarDate,
    solarTerms,
    diurnal,
    ziEvaluation,
    pillars,
    candidateHourSlices,
  });
}

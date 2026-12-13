import { DestinyValidationError } from '../types/errors.js';
import type {
  ClauseKey,
  ConfidenceLevel,
  RuleProfile,
  YearPillarBoundary,
  ZiHourSplitMode,
} from '../types/index.js';
import type { DiurnalSolarEvents, SolarTermContext } from './astronomy-solar.js';
import type { BoundarySensitivityAlert } from './boundary-window.js';
import type { CivilDateTimeParts, CivilTimeResolution } from './dst-china.js';
import type { CandidateHourSlice, PillarIndices } from './pillar-math.js';
import type { ZiHourEvaluation, ZiHourPolicyInput } from './zi-hour-policy.js';

export const CANONICAL_TIME_BRAND: unique symbol = Symbol.for(
  'destiny-core.kernel.CanonicalTimeContext',
);

export class DoubleTimeCorrectionError extends DestinyValidationError {
  public constructor(message = 'True solar time correction has already been applied and locked.') {
    super('ERR_DOUBLE_TRUE_SOLAR_CORRECTION', message);
    this.name = 'DoubleTimeCorrectionError';
  }
}

export interface LunarCalendarDate {
  readonly lunarYear: number;
  readonly lunarMonth: number;
  readonly isLeapMonth: boolean;
  readonly lunarDay: number;
  readonly lunarMonthDayCount: number;
}

export interface TrueSolarAudit {
  readonly applied: boolean;
  readonly immutableLock: true;
  readonly dstCorrectionSeconds: number;
  readonly longitudeCorrectionSeconds: number;
  readonly equationOfTimeSeconds: number;
  readonly totalShiftFromWallClockSeconds: number;
  readonly effectiveSolarOffsetFromUtcSeconds: number;
}

export type TimePrecisionMode = 'exact' | 'shichen' | 'unknown_hour' | 'interval';

export interface LunarInputParts {
  readonly year: number;
  readonly month: number;
  readonly isLeapMonth?: boolean;
  readonly day: number;
  readonly hour?: number;
  readonly minute?: number;
  readonly second?: number;
}

export interface CanonicalTimeInput {
  readonly calendar?: 'solar' | 'lunar';
  readonly localIso?: string;
  readonly civilParts?: CivilDateTimeParts;
  readonly lunar?: LunarInputParts;
  readonly ianaTimeZone?: string;
  readonly explicitUtcOffsetMinutes?: number;
  readonly disambiguateFold?: 'earlier' | 'later';
  readonly disableChinaDst?: boolean;
  readonly latitudeDeg: number;
  readonly longitudeDeg: number;
  readonly elevationMeters?: number;
  readonly ruleProfile?: RuleProfile;
  readonly useTrueSolarTime?: boolean;
  readonly ziHourMode?: ZiHourPolicyInput;
  readonly yearPillarBoundary?: YearPillarBoundary;
  readonly boundaryWindowMinutes?: number;
  readonly timePrecision?: TimePrecisionMode;
  readonly knownHourBranchIndex?: number;
  readonly isLateZi?: boolean;
  readonly intervalHalfWidthMinutes?: number;
  readonly alreadyTrueSolarCorrected?: boolean;
}

export interface CanonicalTimeContext {
  readonly [CANONICAL_TIME_BRAND]: true;
  readonly utcEpochMs: number;
  readonly ianaTimeZone: string;
  readonly observer: {
    readonly latitudeDeg: number;
    readonly longitudeDeg: number;
    readonly elevationMeters: number;
  };
  readonly timePrecision: TimePrecisionMode;
  readonly hourKnown: boolean;
  readonly timeConfidence: ConfidenceLevel;
  readonly policy: {
    readonly useTrueSolarTime: boolean;
    readonly ziHourSplitMode: ZiHourSplitMode;
    readonly yearPillarBoundary: YearPillarBoundary;
    readonly boundaryWindowMinutes: number;
  };
  readonly civilResolution: CivilTimeResolution;
  readonly trueSolarAudit: TrueSolarAudit;
  readonly effectiveSolarDate: {
    readonly year: number;
    readonly month: number;
    readonly day: number;
    readonly secondsSinceMidnight: number;
  };
  readonly lunarDate: LunarCalendarDate;
  readonly solarTerms: SolarTermContext;
  readonly diurnal: DiurnalSolarEvents;
  readonly ziEvaluation: ZiHourEvaluation;
  readonly pillars: {
    readonly year: PillarIndices;
    readonly month: PillarIndices;
    readonly day: PillarIndices;
    readonly hour: PillarIndices | null;
  };
  readonly candidateHourSlices: readonly CandidateHourSlice[];
  readonly boundaryAlerts: readonly BoundarySensitivityAlert[];
  readonly auditClauseKeys: readonly ClauseKey[];
}

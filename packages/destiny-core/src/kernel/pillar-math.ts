import { DestinyValidationError } from '../types/errors.js';
import type { SolarDay } from 'tyme4ts';
import type { ZiHourSplitMode } from '../types/index.js';
import { deriveHourStemFromDayStem, evaluateZiHourPolicy } from './zi-hour-policy.js';

export interface PillarIndices {
  readonly ganzhiIndex: number;
  readonly stemIndex: number;
  readonly branchIndex: number;
}

export interface CandidateHourSlice {
  readonly sliceIndex: number;
  readonly hourBranchIndex: number;
  readonly isLateZi: boolean;
  readonly representativeUtcMs: number;
  readonly dayPillar: PillarIndices;
  readonly hourPillar: PillarIndices;
}

/** Combine stem [0..9] and branch [0..11] of matching parity into 60-Jiazi index [0..59] */
export function ganzhiFromStemBranch(stemIndex: number, branchIndex: number): PillarIndices {
  const s = ((stemIndex % 10) + 10) % 10;
  const b = ((branchIndex % 12) + 12) % 12;
  if (s % 2 !== b % 2) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      `Mismatched stem/branch parity: stem=${s}, branch=${b}.`,
    );
  }
  const k = ((s - b + 12) % 12) / 2;
  const ganzhiIndex = (k * 10 + s) % 60;
  return { ganzhiIndex, stemIndex: s, branchIndex: b };
}

export function pillarFromGanzhiIndex(ganzhiIndex: number): PillarIndices {
  const idx = ((ganzhiIndex % 60) + 60) % 60;
  return { ganzhiIndex: idx, stemIndex: idx % 10, branchIndex: idx % 12 };
}

const CANDIDATE_SPECS: readonly { branch: number; lateZi: boolean; offsetSec: number }[] = [
  { branch: 0, lateZi: false, offsetSec: 1800 },
  { branch: 1, lateZi: false, offsetSec: 7200 },
  { branch: 2, lateZi: false, offsetSec: 14400 },
  { branch: 3, lateZi: false, offsetSec: 21600 },
  { branch: 4, lateZi: false, offsetSec: 28800 },
  { branch: 5, lateZi: false, offsetSec: 36000 },
  { branch: 6, lateZi: false, offsetSec: 43200 },
  { branch: 7, lateZi: false, offsetSec: 50400 },
  { branch: 8, lateZi: false, offsetSec: 57600 },
  { branch: 9, lateZi: false, offsetSec: 64800 },
  { branch: 10, lateZi: false, offsetSec: 72000 },
  { branch: 11, lateZi: false, offsetSec: 79200 },
  { branch: 0, lateZi: true, offsetSec: 84600 },
] as const;

export function buildCandidateHourSlices(params: {
  readonly baseSolarDay: SolarDay;
  readonly localMidnightUtcMs: number;
  readonly ziMode: ZiHourSplitMode;
  readonly precision: 'exact' | 'shichen' | 'unknown_hour' | 'interval';
  readonly utcEpochMs: number;
  readonly halfWidthMin: number;
}): readonly CandidateHourSlice[] {
  if (params.precision === 'exact' || params.precision === 'shichen') {
    return [];
  }
  const halfMs = params.halfWidthMin * 60000;
  const result: CandidateHourSlice[] = [];
  for (const spec of CANDIDATE_SPECS) {
    const repUtc = params.localMidnightUtcMs + spec.offsetSec * 1000;
    if (
      params.precision === 'interval' &&
      Math.abs(repUtc - params.utcEpochMs) > halfMs + 3600000
    ) {
      continue;
    }
    const ziEval = evaluateZiHourPolicy(spec.offsetSec, params.ziMode);
    const dayGz = params.baseSolarDay
      .next(ziEval.dayPillarDateOffsetDays)
      .getSixtyCycleDay()
      .getSixtyCycle()
      .getIndex();
    const hourDayStem = params.baseSolarDay
      .next(ziEval.hourStemDateOffsetDays)
      .getSixtyCycleDay()
      .getSixtyCycle()
      .getHeavenStem()
      .getIndex();
    const hourStem = deriveHourStemFromDayStem(hourDayStem, ziEval.hourBranchIndex);
    result.push({
      sliceIndex: result.length,
      hourBranchIndex: ziEval.hourBranchIndex,
      isLateZi: spec.lateZi,
      representativeUtcMs: repUtc,
      dayPillar: pillarFromGanzhiIndex(dayGz),
      hourPillar: ganzhiFromStemBranch(hourStem, ziEval.hourBranchIndex),
    });
  }
  return result;
}

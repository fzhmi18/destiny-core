import type { CanonicalTimeContext } from '../../kernel/canonical-time.js';
import { createDrawRng } from '../../kernel/replay-rng.js';
import { ganzhiFromStemBranch } from '../../kernel/pillar-math.js';
import { deriveHourStemFromDayStem } from '../../kernel/zi-hour-policy.js';
import { getStemMeta, getBranchMeta } from '../../primitives/wuxing-ganzhi.js';
import { required } from '../../primitives/checked.js';
import { DestinyValidationError } from '../../types/errors.js';
import {
  classicalMetadata,
  mod,
  positiveInteger,
  requireClassicalTime,
} from '../classical-context.js';
import { jinkoujueAnalysis, positionStrength } from './rules.js';

export interface JinkoujueInput {
  readonly time: CanonicalTimeContext;
  readonly mode: 'time' | 'number' | 'branch' | 'random';
  readonly number?: number;
  /** Zi=0 .. Hai=11. */
  readonly branch?: number;
  readonly seed?: string;
  readonly samples?: readonly number[];
  readonly dayNightRule?: 'mao_you' | 'solar_horizon';
}
const DAY_GUIREN = [1, 0, 11, 11, 1, 0, 1, 6, 5, 5];
const NIGHT_GUIREN = [7, 8, 9, 9, 7, 8, 7, 2, 3, 3];
const GOD_NAMES = [
  'guiren',
  'tengshe',
  'zhuque',
  'liuhe',
  'gouchen',
  'qinglong',
  'tiankong',
  'baihu',
  'taichang',
  'xuanwu',
  'taiyin',
  'tianhou',
];
const GOD_BRANCHES = [1, 5, 6, 3, 4, 2, 10, 8, 7, 0, 9, 11];

function earthDivision(input: JinkoujueInput) {
  if (input.mode === 'random') {
    if (input.samples !== undefined && input.samples.length !== 1) {
      throw new DestinyValidationError(
        'ERR_SAMPLE_COUNT',
        'Random earth division consumes one sample.',
      );
    }
    const rng = createDrawRng(input);
    return { branch: rng.nextInt(0, 11), samplingRecords: rng.records };
  }
  if (input.samples !== undefined)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Samples require random mode.');
  if (input.mode === 'number') {
    const number = input.number;
    if (number === undefined)
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Number is required.');
    positiveInteger(number);
    return { branch: mod(number - 1, 12), samplingRecords: [] };
  }
  if (input.mode === 'branch') {
    return { branch: validatedBranch(input.branch), samplingRecords: [] };
  }
  if (input.mode !== 'time')
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown casting mode.');
  return { branch: input.time.ziEvaluation.hourBranchIndex, samplingRecords: [] };
}
function validatedBranch(branch: number | undefined): number {
  if (branch === undefined || !Number.isInteger(branch) || branch < 0 || branch > 11) {
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Earth division must be 0..11.');
  }
  return branch;
}
function dayNight(input: JinkoujueInput): boolean {
  const rule = input.dayNightRule ?? 'mao_you';
  if (rule === 'solar_horizon') return input.time.diurnal.isDaytime;
  if (rule !== 'mao_you')
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown day/night rule.');
  const hour = input.time.ziEvaluation.hourBranchIndex;
  return hour >= 3 && hour <= 8;
}

export function evaluateJinkoujue(input: JinkoujueInput) {
  requireClassicalTime(input.time, true);
  const time = input.time,
    day = time.pillars.day;
  const earth = earthDivision(input),
    daytime = dayNight(input);
  const start = required((daytime ? DAY_GUIREN : NIGHT_GUIREN)[day.stemIndex]);
  const direction = start >= 5 && start <= 10 ? -1 : 1;
  const godIndex = mod(direction * (earth.branch - start), 12);
  const godBranch = required(GOD_BRANCHES[godIndex]);
  const generalBranch = mod(
    time.solarTerms.yuejiangBranchIndex + earth.branch - time.ziEvaluation.hourBranchIndex,
    12,
  );
  const humanStem = deriveHourStemFromDayStem(day.stemIndex, earth.branch);
  const voidStart = mod(day.branchIndex - day.stemIndex + 10, 12);
  const voidBranches = [voidStart, (voidStart + 1) % 12];
  const branchPosition = (role: 'guishen' | 'jiangshen' | 'difen', branch: number) => {
    const stemIndex = deriveHourStemFromDayStem(day.stemIndex, branch);
    const meta = getBranchMeta(branch);
    return {
      role,
      branchIndex: branch,
      branch: meta.code,
      stemIndex,
      stem: getStemMeta(stemIndex).code,
      ganzhiIndex: ganzhiFromStemBranch(stemIndex, branch).ganzhiIndex,
      wuxing: meta.wuxing,
      polarity: meta.polarity,
      void: voidBranches.includes(branch),
      strength: positionStrength(meta.wuxing, time.pillars.month.branchIndex),
      clauseKey: `jinkoujue:position.${role}` as const,
    };
  };
  const humanMeta = getStemMeta(humanStem);
  const positions = [
    {
      role: 'renyuan' as const,
      stemIndex: humanStem,
      stem: humanMeta.code,
      branchIndex: null,
      branch: null,
      ganzhiIndex: null,
      wuxing: humanMeta.wuxing,
      polarity: humanMeta.polarity,
      void: null,
      strength: positionStrength(humanMeta.wuxing, time.pillars.month.branchIndex),
      clauseKey: 'jinkoujue:position.renyuan' as const,
    },
    { ...branchPosition('guishen', godBranch), god: required(GOD_NAMES[godIndex]) },
    branchPosition('jiangshen', generalBranch),
    branchPosition('difen', earth.branch),
  ];
  return {
    ...classicalMetadata(time, 'jinkoujue:four_positions', 'jinkoujue.jia_wu_geng.v1'),
    mode: input.mode,
    positions,
    voidBranches,
    ...jinkoujueAnalysis(positions),
    monthGeneral: { branchIndex: time.solarTerms.yuejiangBranchIndex, basis: 'exact_zhongqi' },
    dayNight: {
      daytime,
      rule: input.dayNightRule ?? 'mao_you',
      guirenStartBranch: start,
      direction,
    },
    strengthBasis: 'seasonal_month_branch',
    samplingRecords: earth.samplingRecords,
  };
}

import type { QizhengStar } from './foundation.registry.js';
import { MANSIONS_28 } from 'destiny-core/primitives';

type State = 'shengdian' | 'rumiao' | 'wang' | 'xi' | 'le' | 'xian';
/** Guolao v15, separate named palace verses. Branch numbers Zi..Hai.
 * No missing cell is filled by symmetry, nor is fall the complement of dignity.
 */
const PALACE_VERSES: readonly [State, QizhengStar, readonly number[]][] = [
  ['rumiao', 'saturn', [1]],
  ['rumiao', 'rahu', [2, 6]],
  ['rumiao', 'mars', [3]],
  ['rumiao', 'venus', [4]],
  ['rumiao', 'ketu', [5, 11]],
  ['rumiao', 'mercury', [6]],
  ['rumiao', 'yuebei', [7]],
  ['rumiao', 'ziqi', [8]],
  ['rumiao', 'sun', [10]],
  ['rumiao', 'moon', [10]],
  ['rumiao', 'jupiter', [11]],
  ['wang', 'mercury', [0, 5]],
  ['wang', 'mars', [1]],
  ['wang', 'yuebei', [2]],
  ['wang', 'saturn', [3, 4]],
  ['wang', 'rahu', [3]],
  ['wang', 'ketu', [3]],
  ['wang', 'sun', [5, 10]],
  ['wang', 'venus', [6, 11]],
  ['wang', 'jupiter', [7, 11]],
  ['wang', 'ziqi', [8]],
  ['wang', 'moon', [9]],
  ['le', 'saturn', [0, 1]],
  ['le', 'jupiter', [2, 11]],
  ['le', 'mars', [3, 10]],
  ['le', 'venus', [4, 9]],
  ['le', 'mercury', [5, 8]],
  ['le', 'sun', [6]],
  ['le', 'moon', [7]],
  ['xi', 'sun', [2]],
  ['xi', 'moon', [3]],
  ['xi', 'mercury', [4]],
  ['xi', 'venus', [5]],
  ['xi', 'saturn', [6]],
  ['xi', 'jupiter', [7]],
  ['xi', 'mars', [8]],
  ['shengdian', 'rahu', [3, 9]],
  ['shengdian', 'ketu', [3, 9]],
  ['shengdian', 'yuebei', [2, 8]],
  ['shengdian', 'ziqi', [2, 8]],
  ['xian', 'mars', [9]],
  ['xian', 'mercury', [10]],
  ['xian', 'saturn', [5]],
  ['xian', 'jupiter', [0]],
  ['xian', 'venus', [2]],
];
const palaceRules = PALACE_VERSES.flatMap(([state, star, branches]) =>
  branches.map((branch) => ({
    ruleId: `guolao.v15.${state}.${star}.branch${branch}`,
    star,
    state,
    signIndex: (10 - branch + 12) % 12,
    mansionCode: null,
    fromDegree: 0,
    untilDegree: 30,
    source:
      state === 'shengdian'
        ? 'guolao_xingzong.v15.dianyuan_palace_variant'
        : `guolao_xingzong.v15.${state}_palace_verse`,
    calibrationStatus: 'source_transcribed' as const,
  })),
);
/** Guolao v5: the seven luminaries ascend in their own named mansions.
 * This differs from the v15 palace-based Dianyuan verse above.
 */
const MANSION_LORDS: Readonly<Record<string, QizhengStar>> = {
  sun: 'sun',
  moon: 'moon',
  wood: 'jupiter',
  fire: 'mars',
  earth: 'saturn',
  metal: 'venus',
  water: 'mercury',
};
const mansionRules = MANSIONS_28.map((m) => ({
  ruleId: `guolao.v5.shengdian.mansion.${m.code}`,
  star: MANSION_LORDS[m.luminary] as QizhengStar,
  state: 'shengdian' as const,
  signIndex: null,
  mansionCode: m.code,
  fromDegree: 0,
  untilDegree: 360,
  source: 'guolao_xingzong.v5.seven_luminaries_own_mansions',
  calibrationStatus: 'source_transcribed' as const,
}));
export const GUOLAO_DIGNITY_BASELINE = [...palaceRules, ...mansionRules];

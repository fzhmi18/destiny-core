import type { Wuxing } from 'destiny-core/primitives';
import type { LiurenRuleProfile } from './profile.js';

export type Triple = readonly [number, number, number];
export type LiurenMethod =
  'zeike' | 'biyong' | 'shehai' | 'yaoke' | 'maoxing' | 'bieze' | 'bazhuan' | 'fuyin' | 'fanyin';
export interface Lesson {
  readonly index: number;
  readonly lower: number;
  readonly lowerKind: 'stem' | 'branch';
  readonly lowerPalace: number;
  readonly upper: number;
  readonly lowerElement: Wuxing;
  readonly direction: 'lower_controls_upper' | 'upper_controls_lower' | 'none';
}
export interface ShehaiStep {
  readonly palace: number;
  readonly branchHarm: boolean;
  readonly lodgedStemHarms: readonly number[];
  readonly harmCount: number;
}
export interface ShehaiCandidate {
  readonly upper: number;
  readonly fromPalace: number;
  readonly direction: Lesson['direction'];
  readonly steps: readonly ShehaiStep[];
  readonly stepCount: number;
  readonly depth: number;
  readonly seasonRank: number;
}
export interface Transmission {
  readonly method: LiurenMethod;
  readonly subtype: string;
  readonly branches: Triple;
  readonly candidates: readonly number[];
  readonly shehai: readonly ShehaiCandidate[];
  readonly decision: readonly string[];
}
export interface LiurenChart {
  readonly dayGanzhiIndex: number;
  readonly dayStem: number;
  readonly dayBranch: number;
  readonly offset: number;
  readonly profile: LiurenRuleProfile;
  /** Indexed by earth branch, value is the heaven branch. */
  readonly heaven: readonly number[];
  /** Indexed by heaven branch, value is the earth branch. */
  readonly earth: readonly number[];
  readonly stemPalace: number;
  readonly lessons: readonly Lesson[];
  readonly transmission: Transmission;
  readonly voidBranches: readonly [number, number];
}

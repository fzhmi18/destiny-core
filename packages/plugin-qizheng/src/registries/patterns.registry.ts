import type { QizhengStar } from './foundation.registry.js';
export type QizhengPredicate =
  | { readonly kind: 'all'; readonly items: readonly QizhengPredicate[] }
  | { readonly kind: 'star_sign'; readonly star: QizhengStar; readonly sign: number }
  | { readonly kind: 'life_sign_in'; readonly signs: readonly number[] }
  | { readonly kind: 'flank_life'; readonly stars: readonly [QizhengStar, QizhengStar] }
  | { readonly kind: 'same_palace'; readonly stars: readonly [QizhengStar, QizhengStar] };
export interface QizhengPatternRule {
  readonly id: string;
  readonly sourceSection: string;
  readonly calibrationStatus: 'source_verified' | 'structural_only' | 'pending_collation';
  readonly predicate: QizhengPredicate | null;
}
/** Declarative structural candidates; an absent predicate must never be treated as a match. */
export const QIZHENG_PATTERN_REGISTRY: readonly QizhengPatternRule[] = [
  {
    id: 'junchen_qinghui',
    sourceSection: 'xian_tian.queen_king',
    calibrationStatus: 'structural_only',
    predicate: {
      kind: 'all',
      items: [
        { kind: 'star_sign', star: 'sun', sign: 4 },
        { kind: 'star_sign', star: 'moon', sign: 3 },
        { kind: 'life_sign_in', signs: [3, 4] },
      ],
    },
  },
  {
    id: 'wenwu_liangquan',
    sourceSection: 'wenwu_liangban',
    calibrationStatus: 'pending_collation',
    predicate: null,
  },
  {
    id: 'shuimu_qingqi',
    sourceSection: 'shiyi_yao_dingge',
    calibrationStatus: 'pending_collation',
    predicate: null,
  },
  {
    id: 'jinshui_xianghan',
    sourceSection: 'shiyi_yao_dingge',
    calibrationStatus: 'structural_only',
    predicate: { kind: 'same_palace', stars: ['venus', 'mercury'] },
  },
  {
    id: 'riyue_jiaming',
    sourceSection: 'riyue_jiaming',
    calibrationStatus: 'structural_only',
    predicate: { kind: 'flank_life', stars: ['sun', 'moon'] },
  },
  {
    id: 'luma_tongxiang',
    sourceSection: 'luma_tongxiang',
    calibrationStatus: 'pending_collation',
    predicate: null,
  },
  {
    id: 'huoluo_jiaming',
    sourceSection: 'huoluo_jiaming',
    calibrationStatus: 'structural_only',
    predicate: { kind: 'flank_life', stars: ['mars', 'rahu'] },
  },
  {
    id: 'jingui_jiari',
    sourceSection: 'jingui_jiari',
    calibrationStatus: 'pending_collation',
    predicate: null,
  },
  {
    id: 'shangguan_fanzhu',
    sourceSection: 'shangguan_fanzhu',
    calibrationStatus: 'pending_collation',
    predicate: null,
  },
];

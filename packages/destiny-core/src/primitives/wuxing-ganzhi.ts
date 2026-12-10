export type Wuxing = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type YinYang = 'yang' | 'yin';

export const WUXING_ORDER: readonly Wuxing[] = ['wood', 'fire', 'earth', 'metal', 'water'] as const;

const WUXING_INDEX: Readonly<Record<Wuxing, number>> = {
  wood: 0,
  fire: 1,
  earth: 2,
  metal: 3,
  water: 4,
};

export type WuxingInteraction =
  'same' | 'generates' | 'generated_by' | 'controls' | 'controlled_by';

/** Returns the element generated (生) by `source` */
export function wuxingGenerates(source: Wuxing): Wuxing {
  return WUXING_ORDER[(WUXING_INDEX[source] + 1) % 5] as Wuxing;
}

/** Returns the element controlled (克) by `source` */
export function wuxingControls(source: Wuxing): Wuxing {
  return WUXING_ORDER[(WUXING_INDEX[source] + 2) % 5] as Wuxing;
}

/** Computes directed five-element relationship from `source` to `target` */
export function getWuxingInteraction(source: Wuxing, target: Wuxing): WuxingInteraction {
  const diff = (WUXING_INDEX[target] - WUXING_INDEX[source] + 5) % 5;
  switch (diff) {
    case 0:
      return 'same';
    case 1:
      return 'generates';
    case 2:
      return 'controls';
    case 3:
      return 'controlled_by';
    default:
      return 'generated_by';
  }
}

export type HeavenlyStemCode =
  'jia' | 'yi' | 'bing' | 'ding' | 'wu' | 'ji' | 'geng' | 'xin' | 'ren' | 'gui';

export interface HeavenlyStemMeta {
  readonly index: number;
  readonly code: HeavenlyStemCode;
  readonly wuxing: Wuxing;
  readonly polarity: YinYang;
}

export const HEAVENLY_STEMS: readonly HeavenlyStemMeta[] = [
  { index: 0, code: 'jia', wuxing: 'wood', polarity: 'yang' },
  { index: 1, code: 'yi', wuxing: 'wood', polarity: 'yin' },
  { index: 2, code: 'bing', wuxing: 'fire', polarity: 'yang' },
  { index: 3, code: 'ding', wuxing: 'fire', polarity: 'yin' },
  { index: 4, code: 'wu', wuxing: 'earth', polarity: 'yang' },
  { index: 5, code: 'ji', wuxing: 'earth', polarity: 'yin' },
  { index: 6, code: 'geng', wuxing: 'metal', polarity: 'yang' },
  { index: 7, code: 'xin', wuxing: 'metal', polarity: 'yin' },
  { index: 8, code: 'ren', wuxing: 'water', polarity: 'yang' },
  { index: 9, code: 'gui', wuxing: 'water', polarity: 'yin' },
] as const;

export function getStemMeta(stemIndex: number): HeavenlyStemMeta {
  const idx = ((stemIndex % 10) + 10) % 10;
  return HEAVENLY_STEMS[idx] as HeavenlyStemMeta;
}

export type EarthlyBranchCode =
  'zi' | 'chou' | 'yin' | 'mao' | 'chen' | 'si' | 'wu' | 'wei' | 'shen' | 'you' | 'xu' | 'hai';

export interface EarthlyBranchMeta {
  readonly index: number;
  readonly code: EarthlyBranchCode;
  readonly wuxing: Wuxing;
  readonly polarity: YinYang;
  readonly groupRole: 'cardinal' | 'seasonal_open' | 'grave_storage';
}

export const EARTHLY_BRANCHES: readonly EarthlyBranchMeta[] = [
  { index: 0, code: 'zi', wuxing: 'water', polarity: 'yang', groupRole: 'cardinal' },
  { index: 1, code: 'chou', wuxing: 'earth', polarity: 'yin', groupRole: 'grave_storage' },
  { index: 2, code: 'yin', wuxing: 'wood', polarity: 'yang', groupRole: 'seasonal_open' },
  { index: 3, code: 'mao', wuxing: 'wood', polarity: 'yin', groupRole: 'cardinal' },
  { index: 4, code: 'chen', wuxing: 'earth', polarity: 'yang', groupRole: 'grave_storage' },
  { index: 5, code: 'si', wuxing: 'fire', polarity: 'yin', groupRole: 'seasonal_open' },
  { index: 6, code: 'wu', wuxing: 'fire', polarity: 'yang', groupRole: 'cardinal' },
  { index: 7, code: 'wei', wuxing: 'earth', polarity: 'yin', groupRole: 'grave_storage' },
  { index: 8, code: 'shen', wuxing: 'metal', polarity: 'yang', groupRole: 'seasonal_open' },
  { index: 9, code: 'you', wuxing: 'metal', polarity: 'yin', groupRole: 'cardinal' },
  { index: 10, code: 'xu', wuxing: 'earth', polarity: 'yang', groupRole: 'grave_storage' },
  { index: 11, code: 'hai', wuxing: 'water', polarity: 'yin', groupRole: 'seasonal_open' },
] as const;

export function getBranchMeta(branchIndex: number): EarthlyBranchMeta {
  const idx = ((branchIndex % 12) + 12) % 12;
  return EARTHLY_BRANCHES[idx] as EarthlyBranchMeta;
}

export interface NayinMeta {
  readonly pairIndex: number;
  readonly code: string;
  readonly wuxing: Wuxing;
}

export const NAYIN_30: readonly NayinMeta[] = [
  { pairIndex: 0, code: 'hai_zhong_jin', wuxing: 'metal' },
  { pairIndex: 1, code: 'lu_zhong_huo', wuxing: 'fire' },
  { pairIndex: 2, code: 'da_lin_mu', wuxing: 'wood' },
  { pairIndex: 3, code: 'lu_pang_tu', wuxing: 'earth' },
  { pairIndex: 4, code: 'jian_feng_jin', wuxing: 'metal' },
  { pairIndex: 5, code: 'shan_tou_huo', wuxing: 'fire' },
  { pairIndex: 6, code: 'jian_xia_shui', wuxing: 'water' },
  { pairIndex: 7, code: 'cheng_tou_tu', wuxing: 'earth' },
  { pairIndex: 8, code: 'bai_la_jin', wuxing: 'metal' },
  { pairIndex: 9, code: 'yang_liu_mu', wuxing: 'wood' },
  { pairIndex: 10, code: 'quan_zhong_shui', wuxing: 'water' },
  { pairIndex: 11, code: 'wu_shang_tu', wuxing: 'earth' },
  { pairIndex: 12, code: 'pi_li_huo', wuxing: 'fire' },
  { pairIndex: 13, code: 'song_bai_mu', wuxing: 'wood' },
  { pairIndex: 14, code: 'chang_liu_shui', wuxing: 'water' },
  { pairIndex: 15, code: 'sha_zhong_jin', wuxing: 'metal' },
  { pairIndex: 16, code: 'shan_xia_huo', wuxing: 'fire' },
  { pairIndex: 17, code: 'ping_di_mu', wuxing: 'wood' },
  { pairIndex: 18, code: 'bi_shang_tu', wuxing: 'earth' },
  { pairIndex: 19, code: 'jin_bo_jin', wuxing: 'metal' },
  { pairIndex: 20, code: 'fu_deng_huo', wuxing: 'fire' },
  { pairIndex: 21, code: 'tian_he_shui', wuxing: 'water' },
  { pairIndex: 22, code: 'da_yi_tu', wuxing: 'earth' },
  { pairIndex: 23, code: 'chai_chuan_jin', wuxing: 'metal' },
  { pairIndex: 24, code: 'sang_zhe_mu', wuxing: 'wood' },
  { pairIndex: 25, code: 'da_xi_shui', wuxing: 'water' },
  { pairIndex: 26, code: 'sha_zhong_tu', wuxing: 'earth' },
  { pairIndex: 27, code: 'tian_shang_huo', wuxing: 'fire' },
  { pairIndex: 28, code: 'shi_liu_mu', wuxing: 'wood' },
  { pairIndex: 29, code: 'da_hai_shui', wuxing: 'water' },
] as const;

/** Resolves 60-Jiazi Nayin metadata from Ganzhi index [0..59] */
export function getNayinForGanzhi(ganzhiIndex: number): NayinMeta {
  const idx = ((ganzhiIndex % 60) + 60) % 60;
  return NAYIN_30[Math.floor(idx / 2)] as NayinMeta;
}

/**
 * Computes Xunkong (旬空 / Void Branches) pair [b1, b2] for any Ganzhi index [0..59].
 * Works identically for Year Xunkong (年空), Day Xunkong (日空), or Hour Xunkong (时空).
 */
export function getXunkongBranches(ganzhiIndex: number): readonly [number, number] {
  const idx = ((ganzhiIndex % 60) + 60) % 60;
  const xunStartIndex = Math.floor(idx / 10) * 10;
  const xunLeadBranch = xunStartIndex % 12;
  const void1 = (xunLeadBranch + 10) % 12;
  const void2 = (xunLeadBranch + 11) % 12;
  return [void1, void2] as const;
}

export function isBranchInXunkong(
  referenceGanzhiIndex: number,
  targetBranchIndex: number,
): boolean {
  const [v1, v2] = getXunkongBranches(referenceGanzhiIndex);
  const b = ((targetBranchIndex % 12) + 12) % 12;
  return b === v1 || b === v2;
}

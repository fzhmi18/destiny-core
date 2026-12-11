import type { QizhengStar } from './foundation.registry.js';
/** Guolao Xingzong, book 2: year-stem lookup tables (Jia..Gui). */
export const STEM_STAR_SPIRITS: Readonly<Record<string, readonly QizhengStar[]>> = {
  keming: [
    'jupiter',
    'jupiter',
    'mars',
    'mars',
    'saturn',
    'saturn',
    'venus',
    'venus',
    'mercury',
    'mercury',
  ],
  wenxing: ['rahu', 'ketu', 'venus', 'mars', 'venus', 'ziqi', 'jupiter', 'saturn', 'sun', 'moon'],
  kuixing: ['moon', 'sun', 'rahu', 'ketu', 'mars', 'venus', 'mercury', 'yuebei', 'ziqi', 'mercury'],
};
export const STEM_BRANCH_SPIRITS: Readonly<Record<string, readonly number[]>> = {
  luxun: [2, 3, 5, 6, 5, 6, 8, 9, 11, 0],
  wenchang: [5, 6, 8, 9, 8, 9, 11, 10, 2, 3],
  tianyi: [7, 8, 9, 11, 1, 0, 1, 2, 3, 5],
  yutang: [1, 0, 11, 9, 7, 8, 7, 6, 5, 3],
  guoyin: [10, 11, 1, 2, 1, 2, 4, 5, 7, 8],
};
/** Offsets counted in increasing earthly-branch order from annual Tai Sui. */
export const JIAQIAN_OFFSETS: Readonly<Record<string, number>> = {
  suijia: 0,
  jianfeng: 0,
  tiankong: 1,
  sangmen: 2,
  dici: 2,
  guansuo: 3,
  guanfu: 4,
  wugui: 4,
  feifu: 4,
  sifu: 5,
  xiaohao: 5,
  yuede: 5,
  suipo: 6,
  dahao: 6,
  baobai: 7,
  tiane: 7,
  baihu: 8,
  tianxiong: 8,
  tiande: 9,
  juanshe: 9,
  diaoke: 10,
  tiangou: 10,
  bingfu: 11,
  moyue: 11,
};
export const YEAR_BRANCH_SPIRITS: Readonly<Record<string, readonly number[]>> = {
  disha: [5, 1, 9, 5, 1, 9, 5, 1, 9, 5, 1, 9],
  feilian: [8, 9, 10, 5, 6, 7, 2, 3, 4, 11, 0, 1],
  yima: [2, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8, 5],
};
export const SPIRIT_RULE_SOURCE = {
  canonSourceId: 'guolao_xingzong',
  sectionCode: 'book2.tiangan_dizhi_jixiong_xingli',
  sourceUrl: 'https://www.qiwentop.com/yizang/shu-shu/zhang-guo-xing-zong/1/',
} as const;

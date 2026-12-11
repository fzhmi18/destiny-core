export const QIZHENG_STARS = [
  'sun',
  'moon',
  'jupiter',
  'mars',
  'saturn',
  'venus',
  'mercury',
  'rahu',
  'ketu',
  'yuebei',
  'ziqi',
] as const;
export type QizhengStar = (typeof QIZHENG_STARS)[number];
export const HUAYAO_ROLES = [
  'tianlu',
  'tianan',
  'tianfu',
  'tianhao',
  'tianyin',
  'tiangui',
  'tianxing',
  'tianyin_seal',
  'tianqiu',
  'tianquan',
] as const;
export type HuayaoRole = (typeof HUAYAO_ROLES)[number];
export const HUAYAO_LU_SEQUENCE: readonly QizhengStar[] = [
  'mars',
  'yuebei',
  'jupiter',
  'venus',
  'saturn',
  'moon',
  'mercury',
  'ziqi',
  'ketu',
  'rahu',
];
/** Rows = stems Jia..Gui; columns = Lu, An, Fu, Hao, Yin, Gui, Xing, Yin(seal), Qiu, Quan. */
export const GUOLAO_HUAYAO_TABLE = [
  ['mars', 'yuebei', 'jupiter', 'venus', 'saturn', 'moon', 'mercury', 'ziqi', 'ketu', 'rahu'],
  ['yuebei', 'jupiter', 'venus', 'saturn', 'moon', 'mercury', 'ziqi', 'ketu', 'rahu', 'mars'],
  ['jupiter', 'venus', 'saturn', 'moon', 'mercury', 'ziqi', 'ketu', 'rahu', 'mars', 'yuebei'],
  ['venus', 'saturn', 'moon', 'mercury', 'ziqi', 'ketu', 'rahu', 'mars', 'yuebei', 'jupiter'],
  ['saturn', 'moon', 'mercury', 'ziqi', 'ketu', 'rahu', 'mars', 'yuebei', 'jupiter', 'venus'],
  ['moon', 'mercury', 'ziqi', 'ketu', 'rahu', 'mars', 'yuebei', 'jupiter', 'venus', 'saturn'],
  ['mercury', 'ziqi', 'ketu', 'rahu', 'mars', 'yuebei', 'jupiter', 'venus', 'saturn', 'moon'],
  ['ziqi', 'ketu', 'rahu', 'mars', 'yuebei', 'jupiter', 'venus', 'saturn', 'moon', 'mercury'],
  ['ketu', 'rahu', 'mars', 'yuebei', 'jupiter', 'venus', 'saturn', 'moon', 'mercury', 'ziqi'],
  ['rahu', 'mars', 'yuebei', 'jupiter', 'venus', 'saturn', 'moon', 'mercury', 'ziqi', 'ketu'],
] as const;
export const PALACES = [
  'life',
  'wealth',
  'siblings',
  'property',
  'children',
  'servants',
  'spouse',
  'illness',
  'travel',
  'career',
  'fortune',
  'appearance',
] as const;
/** Zodiac sign Aries..Pisces = Xu, You, Shen, Wei, Wu, Si, Chen, Mao, Yin, Chou, Zi, Hai. */
export const PALACE_RULERS: readonly QizhengStar[] = [
  'mars',
  'venus',
  'mercury',
  'moon',
  'sun',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'saturn',
  'jupiter',
];
/** Order of travel: life -> appearance -> fortune -> career -> ... -> wealth. */
export const DONGWEI_YEARS = [15, 10, 11, 15, 8, 7, 11, 4.5, 4.5, 4.5, 5, 5] as const;
export const DONGWEI_PALACE_ORDER = [0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1] as const;
export const STAR_ELEMENTS = {
  sun: 'fire',
  moon: 'water',
  jupiter: 'wood',
  mars: 'fire',
  saturn: 'earth',
  venus: 'metal',
  mercury: 'water',
  rahu: 'fire',
  ketu: 'earth',
  yuebei: 'water',
  ziqi: 'wood',
} as const;
export const REMAINDER_MASTERS = [
  ['jupiter', 'ziqi'],
  ['mars', 'rahu'],
  ['saturn', 'ketu'],
  ['mercury', 'yuebei'],
] as const;

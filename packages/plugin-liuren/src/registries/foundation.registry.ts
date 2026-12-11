/** Public-domain Liuren Daquan vol. 1; numeric indices use L1 Zi=0, Jia=0. */
export const STEM_PALACES = [2, 4, 5, 7, 5, 7, 8, 10, 11, 1] as const;
export const PUNISHMENT = [3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11] as const;
export const STEM_COMBINE = [5, 6, 7, 8, 9, 0, 1, 2, 3, 4] as const;
export const BRANCH_COMBINE = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2] as const;
export const BRANCH_HARM = [7, 6, 5, 4, 3, 2, 1, 0, 11, 10, 9, 8] as const;
export const GENERAL_CODES = [
  'nobleman',
  'snake',
  'sparrow',
  'six_harmony',
  'hook',
  'dragon',
  'sky',
  'tiger',
  'constant',
  'warrior',
  'moon',
  'empress',
] as const;
export const GENERAL_ELEMENTS = [
  'earth',
  'fire',
  'fire',
  'wood',
  'earth',
  'wood',
  'earth',
  'metal',
  'earth',
  'water',
  'metal',
  'water',
] as const;
export const NOBLEMAN_SONGS = {
  jia_wu_geng_niu_yang: {
    day: [1, 0, 11, 11, 1, 0, 1, 6, 5, 5],
    night: [7, 8, 9, 9, 7, 8, 7, 2, 3, 3],
  },
  jia_yang_wu_geng_niu: {
    day: [7, 0, 11, 11, 1, 0, 1, 6, 5, 5],
    night: [1, 8, 9, 9, 7, 8, 7, 2, 3, 3],
  },
} as const;
export const DAY_LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0] as const;
export const DAY_DE = [2, 8, 5, 11, 5, 2, 8, 5, 11, 5] as const;
export const HORSE_BY_BRANCH = [2, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8, 5] as const;
export const GRAVE_BY_ELEMENT = { wood: 7, fire: 10, earth: 4, metal: 1, water: 4 } as const;
export const TAI_BY_ELEMENT = { wood: 9, fire: 0, earth: 0, metal: 3, water: 6 } as const;
export const GOOD_GENERAL_CODES: readonly string[] = [
  'nobleman',
  'six_harmony',
  'dragon',
  'constant',
  'moon',
  'empress',
];
export const STRENGTH_BY_RELATION = {
  same: 'wang',
  generates: 'xiang',
  generated_by: 'xiu',
  controls: 'si',
  controlled_by: 'qiu',
} as const;
export const COMBINATION_SIX_HARMONY = {
  wood: 10,
  fire: 7,
  earth: -1,
  metal: 4,
  water: 1,
} as const;
export const COMBINATION_ELEMENTS = [
  { branches: [11, 3, 7], element: 'wood' },
  { branches: [2, 6, 10], element: 'fire' },
  { branches: [5, 9, 1], element: 'metal' },
  { branches: [8, 0, 4], element: 'water' },
  { branches: [2, 3, 4], element: 'wood' },
  { branches: [5, 6, 7], element: 'fire' },
  { branches: [8, 9, 10], element: 'metal' },
  { branches: [11, 0, 1], element: 'water' },
] as const;

/** Jicheng Arts 698: named human palaces and transformed-day-stem Yangjiu origins. */
export const HUMAN_PALACES = [
  'life',
  'siblings',
  'spouse',
  'children',
  'wealth',
  'property',
  'career',
  'servants',
  'illness',
  'fortune',
  'appearance',
  'parents',
] as const;
export const TRANSFORM_STARTS = [6, 5, 8, 11, 2] as const;
export const TRANSFORM_YEARS = [5, 4, 1, 3, 2] as const;
/** Arts 697 twelve-station spirit path; not geographic branch order. */
export const RENDAO_SPIRIT_PATH = [11, 6, 2, 3, 4, 9, 8, 0, 5, 10, 7, 1] as const;
export const RENDAO_PALACE_BRANCH: Readonly<Record<number, number>> = {
  1: 11,
  2: 6,
  3: 2,
  4: 3,
  6: 9,
  7: 8,
  8: 0,
  9: 5,
};
export const RENDAO_HOST_CENTER: Readonly<Record<number, number>> = { 5: 10, 15: 7, 25: 10, 35: 1 };
export const RENDAO_GUEST_CENTER: Readonly<Record<number, number>> = { 5: 4, 15: 7, 25: 10, 35: 1 };
export const TAIXUAN_STEMS = [9, 8, 7, 6, 5, 9, 8, 7, 6, 5] as const;
export const TAIXUAN_BRANCHES = [9, 8, 7, 6, 5, 4, 9, 8, 7, 6, 5, 4] as const;
export const POSTERIOR_ELEMENT_NUMBERS = {
  water: 7,
  fire: 9,
  wood: 11,
  metal: 13,
  earth: 10,
} as const;
export const DEFAULT_RENDAO_EPOCH = {
  anchorYear: 1684,
  ancestorFen: 133235450,
  annualFen: 3652425,
} as const;

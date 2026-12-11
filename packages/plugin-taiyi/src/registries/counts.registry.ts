/** Independent number categories from Jinjing v2/v6, not a complete palace-dependent harmony verdict. */
export const COUNT_HARMONY = [
  { code: 'upper', values: [14, 18, 33] },
  { code: 'middle', values: [23, 29, 32] },
  { code: 'lower', values: [12, 16, 27, 34, 38] },
] as const;
export const COUNT_COMPOUND = [
  { code: 'repeated_yang', values: [33, 39] },
  { code: 'repeated_yin', values: [22, 26] },
  { code: 'mixed_yin', values: [24, 28] },
  { code: 'mixed_yang', values: [13, 19, 31, 37] },
] as const;
export const YANG_PALACES: readonly number[] = [8, 3, 4, 9];
export const RENDAO_HARMONY = [
  { code: 'upper', values: [14, 18] },
  { code: 'middle', values: [23, 29, 32, 36] },
  { code: 'lower', values: [12, 16, 21, 27, 34, 38] },
] as const;

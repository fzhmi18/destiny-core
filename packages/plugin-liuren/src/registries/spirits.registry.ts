/** Month tables indexed by month number minus 1 (Yin month first). Daquan vol.1. */
export const TIANMA = [6, 8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4] as const;
export const HUANGSHU = [2, 2, 2, 5, 5, 5, 8, 8, 8, 11, 11, 11] as const;
export const TIANXI = [10, 10, 10, 1, 1, 1, 4, 4, 4, 7, 7, 7] as const;
export const YUEDE_STEM = [2, 0, 8, 6, 2, 0, 8, 6, 2, 0, 8, 6] as const;
/** Tiande has mixed stem/branch targets; never coerce a stem to a branch silently. */
export const TIANDE = [
  { kind: 'stem', index: 3 },
  { kind: 'branch', index: 8 },
  { kind: 'stem', index: 8 },
  { kind: 'stem', index: 7 },
  { kind: 'branch', index: 11 },
  { kind: 'stem', index: 0 },
  { kind: 'stem', index: 9 },
  { kind: 'branch', index: 2 },
  { kind: 'stem', index: 2 },
  { kind: 'stem', index: 1 },
  { kind: 'branch', index: 5 },
  { kind: 'stem', index: 6 },
] as const;

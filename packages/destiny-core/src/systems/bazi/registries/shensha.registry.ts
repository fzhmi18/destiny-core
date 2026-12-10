import type { Wuxing } from '../../../primitives/index.js';
import type { GuirenTableSchool, RuleRef } from '../../../types/index.js';

export function makeShenshaRef(code: string): RuleRef {
  return {
    ruleId: `bazi.shensha.${code}.v1`,
    canonSourceId: 'sanming_tonghui',
    sectionCode: `juan_03_${code}`,
    schoolTag: 'sanming_shensha',
  };
}

export const TIANYI_GUIREN_TABLES: Readonly<
  Record<GuirenTableSchool, Readonly<Record<number, readonly number[]>>>
> = {
  jia_wu_geng_niu_yang: {
    0: [1, 7],
    1: [0, 8],
    2: [11, 9],
    3: [11, 9],
    4: [1, 7],
    5: [0, 8],
    6: [1, 7],
    7: [6, 2],
    8: [3, 5],
    9: [3, 5],
  },
  jia_yang_wu_geng_niu: {
    0: [7],
    1: [8],
    2: [9],
    3: [11],
    4: [1],
    5: [0],
    6: [1],
    7: [2],
    8: [5],
    9: [3],
  },
};

export const WENCHANG_BY_STEM: Readonly<Record<number, number>> = {
  0: 5,
  1: 6,
  2: 8,
  3: 9,
  4: 8,
  5: 9,
  6: 11,
  7: 0,
  8: 2,
  9: 3,
};

export const TAIJI_BY_STEM: Readonly<Record<number, readonly number[]>> = {
  0: [0, 6],
  1: [0, 6],
  2: [3, 9],
  3: [3, 9],
  4: [1, 4, 7, 10],
  5: [1, 4, 7, 10],
  6: [2, 11],
  7: [2, 11],
  8: [5, 8],
  9: [5, 8],
};

export const LUSHEN_BY_STEM: Readonly<Record<number, number>> = {
  0: 2,
  1: 3,
  2: 5,
  3: 6,
  4: 5,
  5: 6,
  6: 8,
  7: 9,
  8: 11,
  9: 0,
};

export const YANGREN_BY_STEM: Readonly<Record<number, number>> = {
  0: 3,
  1: 2,
  2: 6,
  3: 5,
  4: 6,
  5: 5,
  6: 9,
  7: 8,
  8: 0,
  9: 11,
};

export const JINYU_BY_STEM: Readonly<Record<number, number>> = {
  0: 4,
  1: 5,
  2: 7,
  3: 8,
  4: 7,
  5: 8,
  6: 10,
  7: 11,
  8: 1,
  9: 2,
};

export const GUOYIN_BY_STEM: Readonly<Record<number, number>> = {
  0: 10,
  1: 11,
  2: 1,
  3: 2,
  4: 1,
  5: 2,
  6: 4,
  7: 5,
  8: 7,
  9: 8,
};

export interface TiandeTarget {
  readonly kind: 'stem' | 'branch';
  readonly index: number;
  readonly heIndex: number;
}

/** Month branch -> Tiande target (stem or branch) + Tiande-He target */
export const TIANDE_BY_MONTH_BRANCH: Readonly<Record<number, TiandeTarget>> = {
  0: { kind: 'branch', index: 5, heIndex: 8 }, // Zi -> Si (he Shen)
  1: { kind: 'stem', index: 6, heIndex: 1 }, // Chou -> Geng (he Yi)
  2: { kind: 'stem', index: 3, heIndex: 8 }, // Yin -> Ding (he Ren)
  3: { kind: 'branch', index: 8, heIndex: 5 }, // Mao -> Shen (he Si)
  4: { kind: 'stem', index: 8, heIndex: 3 }, // Chen -> Ren (he Ding)
  5: { kind: 'stem', index: 7, heIndex: 2 }, // Si -> Xin (he Bing)
  6: { kind: 'branch', index: 11, heIndex: 2 }, // Wu -> Hai (he Yin)
  7: { kind: 'stem', index: 0, heIndex: 5 }, // Wei -> Jia (he Ji)
  8: { kind: 'stem', index: 9, heIndex: 4 }, // Shen -> Gui (he Wu)
  9: { kind: 'branch', index: 2, heIndex: 11 }, // You -> Yin (he Hai)
  10: { kind: 'stem', index: 2, heIndex: 7 }, // Xu -> Bing (he Xin)
  11: { kind: 'stem', index: 1, heIndex: 6 }, // Hai -> Yi (he Geng)
};

export const YUEDE_STEM_BY_MONTH_BRANCH: Readonly<Record<number, number>> = {
  0: 8,
  1: 6,
  2: 2,
  3: 0,
  4: 8,
  5: 6,
  6: 2,
  7: 0,
  8: 8,
  9: 6,
  10: 2,
  11: 0,
};

export interface TriadShenshaRow {
  readonly yima: number;
  readonly taohua: number;
  readonly huagai: number;
  readonly jiangxing: number;
  readonly jiesha: number;
  readonly zaisha: number;
  readonly wangshen: number;
}

const WATER_TRIAD_ROW: TriadShenshaRow = {
  yima: 2,
  taohua: 9,
  huagai: 4,
  jiangxing: 0,
  jiesha: 5,
  zaisha: 6,
  wangshen: 11,
};
const FIRE_TRIAD_ROW: TriadShenshaRow = {
  yima: 8,
  taohua: 3,
  huagai: 10,
  jiangxing: 6,
  jiesha: 11,
  zaisha: 0,
  wangshen: 5,
};
const METAL_TRIAD_ROW: TriadShenshaRow = {
  yima: 11,
  taohua: 6,
  huagai: 1,
  jiangxing: 9,
  jiesha: 2,
  zaisha: 3,
  wangshen: 8,
};
const WOOD_TRIAD_ROW: TriadShenshaRow = {
  yima: 5,
  taohua: 0,
  huagai: 7,
  jiangxing: 3,
  jiesha: 8,
  zaisha: 9,
  wangshen: 2,
};

export const TRIAD_SHENSHA_BY_BRANCH: Readonly<Record<number, TriadShenshaRow>> = {
  0: WATER_TRIAD_ROW,
  4: WATER_TRIAD_ROW,
  8: WATER_TRIAD_ROW,
  2: FIRE_TRIAD_ROW,
  6: FIRE_TRIAD_ROW,
  10: FIRE_TRIAD_ROW,
  1: METAL_TRIAD_ROW,
  5: METAL_TRIAD_ROW,
  9: METAL_TRIAD_ROW,
  3: WOOD_TRIAD_ROW,
  7: WOOD_TRIAD_ROW,
  11: WOOD_TRIAD_ROW,
};

export const GUCHEN_GUASU_BY_YEAR_BRANCH: Readonly<
  Record<number, { readonly guchen: number; readonly guasu: number }>
> = {
  11: { guchen: 2, guasu: 10 },
  0: { guchen: 2, guasu: 10 },
  1: { guchen: 2, guasu: 10 },
  2: { guchen: 5, guasu: 1 },
  3: { guchen: 5, guasu: 1 },
  4: { guchen: 5, guasu: 1 },
  5: { guchen: 8, guasu: 4 },
  6: { guchen: 8, guasu: 4 },
  7: { guchen: 8, guasu: 4 },
  8: { guchen: 11, guasu: 7 },
  9: { guchen: 11, guasu: 7 },
  10: { guchen: 11, guasu: 7 },
};

export const XUETANG_CIGUAN_BY_NAYIN_WUXING: Readonly<
  Record<Wuxing, { readonly xuetangBranch: number; readonly ciguanBranch: number }>
> = {
  wood: { xuetangBranch: 11, ciguanBranch: 2 },
  fire: { xuetangBranch: 2, ciguanBranch: 5 },
  earth: { xuetangBranch: 8, ciguanBranch: 11 },
  metal: { xuetangBranch: 5, ciguanBranch: 8 },
  water: { xuetangBranch: 8, ciguanBranch: 11 },
};

export const KUIGANG_GANZHI_SET: ReadonlySet<number> = new Set([16, 28, 34, 46]);
export const SHI_E_DABAI_GANZHI_SET: ReadonlySet<number> = new Set([
  8, 16, 17, 23, 25, 32, 34, 40, 41, 59,
]);
export const YINCHA_YANGCUO_GANZHI_SET: ReadonlySet<number> = new Set([
  12, 13, 14, 27, 28, 29, 42, 43, 44, 57, 58, 59,
]);

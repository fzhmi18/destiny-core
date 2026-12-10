import type { Wuxing } from '../../../primitives/index.js';
import type { RuleRef, SilingTableSchool } from '../../../types/index.js';

export interface SilingNominalSegment {
  readonly stemIndex: number;
  readonly nominalDays: number;
}

export const SILING_RULE_REFS: Readonly<Record<SilingTableSchool, RuleRef>> = {
  yuanhai: {
    ruleId: 'bazi.siling.yuanhai.v1',
    canonSourceId: 'yuanhai_ziping',
    sectionCode: 'juan_01_siling',
    schoolTag: 'yuanhai_standard',
  },
  sanming: {
    ruleId: 'bazi.siling.sanming.v1',
    canonSourceId: 'sanming_tonghui',
    sectionCode: 'juan_02_siling',
    schoolTag: 'sanming_extended',
  },
};

/** Yuanhai Ziping 30-day nominal Month Commander segments (cardinals pure, Hai Jia+Ren) */
export const SILING_YUANHAI_TABLE: Readonly<Record<number, readonly SilingNominalSegment[]>> = {
  0: [{ stemIndex: 9, nominalDays: 30 }], // Zi: Gui 30
  1: [
    { stemIndex: 9, nominalDays: 9 },
    { stemIndex: 7, nominalDays: 3 },
    { stemIndex: 5, nominalDays: 18 },
  ], // Chou: Gui 9, Xin 3, Ji 18
  2: [
    { stemIndex: 4, nominalDays: 7 },
    { stemIndex: 2, nominalDays: 7 },
    { stemIndex: 0, nominalDays: 16 },
  ], // Yin: Wu 7, Bing 7, Jia 16
  3: [{ stemIndex: 1, nominalDays: 30 }], // Mao: Yi 30
  4: [
    { stemIndex: 1, nominalDays: 9 },
    { stemIndex: 9, nominalDays: 3 },
    { stemIndex: 4, nominalDays: 18 },
  ], // Chen: Yi 9, Gui 3, Wu 18
  5: [
    { stemIndex: 4, nominalDays: 7 },
    { stemIndex: 6, nominalDays: 7 },
    { stemIndex: 2, nominalDays: 16 },
  ], // Si: Wu 7, Geng 7, Bing 16
  6: [
    { stemIndex: 5, nominalDays: 10 },
    { stemIndex: 3, nominalDays: 20 },
  ], // Wu: Ji 10, Ding 20
  7: [
    { stemIndex: 3, nominalDays: 9 },
    { stemIndex: 1, nominalDays: 3 },
    { stemIndex: 5, nominalDays: 18 },
  ], // Wei: Ding 9, Yi 3, Ji 18
  8: [
    { stemIndex: 4, nominalDays: 7 },
    { stemIndex: 8, nominalDays: 7 },
    { stemIndex: 6, nominalDays: 16 },
  ], // Shen: Wu 7, Ren 7, Geng 16
  9: [{ stemIndex: 7, nominalDays: 30 }], // You: Xin 30
  10: [
    { stemIndex: 7, nominalDays: 9 },
    { stemIndex: 3, nominalDays: 3 },
    { stemIndex: 4, nominalDays: 18 },
  ], // Xu: Xin 9, Ding 3, Wu 18
  11: [
    { stemIndex: 0, nominalDays: 10 },
    { stemIndex: 8, nominalDays: 20 },
  ], // Hai: Jia 10, Ren 20
};

/** Sanming Tonghui 30-day nominal Month Commander segments (includes residual Qi in cardinals) */
export const SILING_SANMING_TABLE: Readonly<Record<number, readonly SilingNominalSegment[]>> = {
  0: [
    { stemIndex: 8, nominalDays: 10 },
    { stemIndex: 9, nominalDays: 20 },
  ], // Zi: Ren 10, Gui 20
  1: [
    { stemIndex: 9, nominalDays: 9 },
    { stemIndex: 7, nominalDays: 3 },
    { stemIndex: 5, nominalDays: 18 },
  ],
  2: [
    { stemIndex: 4, nominalDays: 7 },
    { stemIndex: 2, nominalDays: 7 },
    { stemIndex: 0, nominalDays: 16 },
  ],
  3: [
    { stemIndex: 0, nominalDays: 10 },
    { stemIndex: 1, nominalDays: 20 },
  ], // Mao: Jia 10, Yi 20
  4: [
    { stemIndex: 1, nominalDays: 9 },
    { stemIndex: 9, nominalDays: 3 },
    { stemIndex: 4, nominalDays: 18 },
  ],
  5: [
    { stemIndex: 4, nominalDays: 5 },
    { stemIndex: 6, nominalDays: 9 },
    { stemIndex: 2, nominalDays: 16 },
  ],
  6: [
    { stemIndex: 2, nominalDays: 10 },
    { stemIndex: 5, nominalDays: 9 },
    { stemIndex: 3, nominalDays: 11 },
  ],
  7: [
    { stemIndex: 3, nominalDays: 9 },
    { stemIndex: 1, nominalDays: 3 },
    { stemIndex: 5, nominalDays: 18 },
  ],
  8: [
    { stemIndex: 4, nominalDays: 10 },
    { stemIndex: 8, nominalDays: 3 },
    { stemIndex: 6, nominalDays: 17 },
  ],
  9: [
    { stemIndex: 6, nominalDays: 10 },
    { stemIndex: 7, nominalDays: 20 },
  ], // You: Geng 10, Xin 20
  10: [
    { stemIndex: 7, nominalDays: 9 },
    { stemIndex: 3, nominalDays: 3 },
    { stemIndex: 4, nominalDays: 18 },
  ],
  11: [
    { stemIndex: 4, nominalDays: 7 },
    { stemIndex: 0, nominalDays: 5 },
    { stemIndex: 8, nominalDays: 18 },
  ],
};

/** Seasonal climate base vector per month branch: coldWarm [-10..+10], dryWet [-10..+10] (+ = warm/dry, - = cold/wet) */
export const MONTH_CLIMATE_BASE: Readonly<
  Record<number, { readonly coldWarm: number; readonly dryWet: number }>
> = {
  0: { coldWarm: -9, dryWet: -7 }, // Zi: mid-winter freezing wet
  1: { coldWarm: -8, dryWet: -6 }, // Chou: late-winter frozen wet earth
  2: { coldWarm: -2, dryWet: -1 }, // Yin: early spring lingering chill
  3: { coldWarm: 2, dryWet: -1 }, // Mao: mid-spring mild
  4: { coldWarm: 3, dryWet: -4 }, // Chen: late-spring damp earth (water reservoir)
  5: { coldWarm: 7, dryWet: 5 }, // Si: early summer hot
  6: { coldWarm: 10, dryWet: 8 }, // Wu: mid-summer scorching
  7: { coldWarm: 8, dryWet: 7 }, // Wei: late-summer parched earth (fire storage)
  8: { coldWarm: 1, dryWet: 2 }, // Shen: early autumn cooling crisp
  9: { coldWarm: -2, dryWet: 3 }, // You: mid-autumn cool dry
  10: { coldWarm: -3, dryWet: 6 }, // Xu: late-autumn dry earth (fire tomb)
  11: { coldWarm: -7, dryWet: -6 }, // Hai: early winter cold water
};

export const STEM_CLIMATE_DELTA: Readonly<
  Record<number, { readonly coldWarm: number; readonly dryWet: number }>
> = {
  0: { coldWarm: 0.5, dryWet: 0.2 }, // Jia
  1: { coldWarm: 0.3, dryWet: -0.2 }, // Yi
  2: { coldWarm: 3.0, dryWet: 2.2 }, // Bing
  3: { coldWarm: 2.0, dryWet: 1.6 }, // Ding
  4: { coldWarm: 0.4, dryWet: 1.2 }, // Wu
  5: { coldWarm: -0.2, dryWet: -1.0 }, // Ji
  6: { coldWarm: -1.0, dryWet: 1.2 }, // Geng
  7: { coldWarm: -1.2, dryWet: 0.6 }, // Xin
  8: { coldWarm: -2.6, dryWet: -2.4 }, // Ren
  9: { coldWarm: -2.2, dryWet: -2.0 }, // Gui
};

export const BRANCH_CLIMATE_DELTA: Readonly<
  Record<number, { readonly coldWarm: number; readonly dryWet: number }>
> = {
  0: { coldWarm: -2.4, dryWet: -2.2 },
  1: { coldWarm: -2.0, dryWet: -1.8 },
  2: { coldWarm: 1.2, dryWet: 0.4 },
  3: { coldWarm: 0.6, dryWet: -0.3 },
  4: { coldWarm: 0.2, dryWet: -1.6 },
  5: { coldWarm: 2.2, dryWet: 1.8 },
  6: { coldWarm: 2.8, dryWet: 2.4 },
  7: { coldWarm: 2.0, dryWet: 2.2 },
  8: { coldWarm: -1.0, dryWet: 0.6 },
  9: { coldWarm: -1.2, dryWet: 1.0 },
  10: { coldWarm: 0.8, dryWet: 2.0 },
  11: { coldWarm: -2.0, dryWet: -2.0 },
};

/** Vault/Tomb branches: Chou(1)->metal, Chen(4)->water, Wei(7)->wood, Xu(10)->fire */
export const VAULT_BRANCH_ELEMENT: Readonly<Record<number, Wuxing>> = {
  1: 'metal',
  4: 'water',
  7: 'wood',
  10: 'fire',
};

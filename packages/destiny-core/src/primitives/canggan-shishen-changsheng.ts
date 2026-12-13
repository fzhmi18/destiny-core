import { DestinyValidationError } from '../types/errors.js';
import type { CangganTableSchool, ChangshengYinRule, CoPalaceRule } from '../types/index.js';
import { getStemMeta, getWuxingInteraction, type Wuxing } from './wuxing-ganzhi.js';

export type CangganQiRole = 'primary' | 'middle' | 'residual';

export interface CangganEntry {
  readonly stemIndex: number;
  readonly role: CangganQiRole;
  readonly weight: number;
}

/** Orthodox Yuanhai Ziping Hidden Stems (本气 / 中气 / 余气) */
const CANGGAN_YUANHAI: Readonly<Record<number, readonly CangganEntry[]>> = {
  0: [{ stemIndex: 9, role: 'primary', weight: 1.0 }],
  1: [
    { stemIndex: 5, role: 'primary', weight: 0.6 },
    { stemIndex: 9, role: 'middle', weight: 0.3 },
    { stemIndex: 7, role: 'residual', weight: 0.1 },
  ],
  2: [
    { stemIndex: 0, role: 'primary', weight: 0.6 },
    { stemIndex: 2, role: 'middle', weight: 0.3 },
    { stemIndex: 4, role: 'residual', weight: 0.1 },
  ],
  3: [{ stemIndex: 1, role: 'primary', weight: 1.0 }],
  4: [
    { stemIndex: 4, role: 'primary', weight: 0.6 },
    { stemIndex: 1, role: 'middle', weight: 0.3 },
    { stemIndex: 9, role: 'residual', weight: 0.1 },
  ],
  5: [
    { stemIndex: 2, role: 'primary', weight: 0.6 },
    { stemIndex: 6, role: 'middle', weight: 0.3 },
    { stemIndex: 4, role: 'residual', weight: 0.1 },
  ],
  6: [
    { stemIndex: 3, role: 'primary', weight: 0.7 },
    { stemIndex: 5, role: 'middle', weight: 0.3 },
  ],
  7: [
    { stemIndex: 5, role: 'primary', weight: 0.6 },
    { stemIndex: 3, role: 'middle', weight: 0.3 },
    { stemIndex: 1, role: 'residual', weight: 0.1 },
  ],
  8: [
    { stemIndex: 6, role: 'primary', weight: 0.6 },
    { stemIndex: 8, role: 'middle', weight: 0.3 },
    { stemIndex: 4, role: 'residual', weight: 0.1 },
  ],
  9: [{ stemIndex: 7, role: 'primary', weight: 1.0 }],
  10: [
    { stemIndex: 4, role: 'primary', weight: 0.6 },
    { stemIndex: 7, role: 'middle', weight: 0.3 },
    { stemIndex: 3, role: 'residual', weight: 0.1 },
  ],
  11: [
    { stemIndex: 8, role: 'primary', weight: 0.7 },
    { stemIndex: 0, role: 'middle', weight: 0.3 },
  ],
};

/** Sanming Tonghui extended table (includes Ren+Gui in Zi, Jia+Yi in Mao, Geng+Xin in You) */
const CANGGAN_SANMING: Readonly<Record<number, readonly CangganEntry[]>> = {
  ...CANGGAN_YUANHAI,
  0: [
    { stemIndex: 9, role: 'primary', weight: 0.67 },
    { stemIndex: 8, role: 'residual', weight: 0.33 },
  ],
  3: [
    { stemIndex: 1, role: 'primary', weight: 0.67 },
    { stemIndex: 0, role: 'residual', weight: 0.33 },
  ],
  9: [
    { stemIndex: 7, role: 'primary', weight: 0.67 },
    { stemIndex: 6, role: 'residual', weight: 0.33 },
  ],
};

/** Returns Earthly Branch hidden stems (本/中/余气) for the configured school */
export function getBranchCanggan(
  branchIndex: number,
  school: CangganTableSchool = 'yuanhai_standard',
): readonly CangganEntry[] {
  const idx = ((branchIndex % 12) + 12) % 12;
  if (school === 'sanming_extended') {
    return CANGGAN_SANMING[idx] ?? [];
  }
  const base = CANGGAN_YUANHAI[idx] ?? [];
  if (school === 'mangpai_simplified') {
    return base.filter(
      (e) => e.role !== 'residual' || idx === 1 || idx === 4 || idx === 7 || idx === 10,
    );
  }
  return base;
}

export type ShishenCode =
  | 'bijian'
  | 'jiecai'
  | 'shishen'
  | 'shangguan'
  | 'piancai'
  | 'zhengcai'
  | 'qisha'
  | 'zhengguan'
  | 'pianyin'
  | 'zhengyin';

export const ALL_SHISHEN: readonly ShishenCode[] = [
  'bijian',
  'jiecai',
  'shishen',
  'shangguan',
  'piancai',
  'zhengcai',
  'qisha',
  'zhengguan',
  'pianyin',
  'zhengyin',
] as const;

const SHISHEN_LOOKUP: Readonly<Record<string, ShishenCode>> = {
  'same:true': 'bijian',
  'same:false': 'jiecai',
  'generates:true': 'shishen',
  'generates:false': 'shangguan',
  'controls:true': 'piancai',
  'controls:false': 'zhengcai',
  'controlled_by:true': 'qisha',
  'controlled_by:false': 'zhengguan',
  'generated_by:true': 'pianyin',
  'generated_by:false': 'zhengyin',
};

/** Derives Ten God (十神) of `targetStemIndex` relative to `dayMasterStemIndex` */
export function deriveShishen(dayMasterStemIndex: number, targetStemIndex: number): ShishenCode {
  const dm = getStemMeta(dayMasterStemIndex);
  const target = getStemMeta(targetStemIndex);
  const rel = getWuxingInteraction(dm.wuxing, target.wuxing);
  const samePolarity = dm.polarity === target.polarity;
  return SHISHEN_LOOKUP[`${rel}:${String(samePolarity)}`] as ShishenCode;
}

/** Unique inverse of `deriveShishen`: returns target stem index [0..9] for `(dayMaster, shishen)` */
export function findStemByShishen(dayMasterStemIndex: number, shishen: ShishenCode): number {
  for (let s = 0; s < 10; s += 1) {
    if (deriveShishen(dayMasterStemIndex, s) === shishen) {
      return s;
    }
  }
  throw new DestinyValidationError(
    'ERR_INVALID_ARGUMENT',
    `Unable to invert shishen "${shishen}".`,
  );
}

export type ChangshengStageCode =
  | 'changsheng'
  | 'muyu'
  | 'guandai'
  | 'linguan'
  | 'diwang'
  | 'shuai'
  | 'bing'
  | 'si'
  | 'mu'
  | 'jue'
  | 'tai'
  | 'yang';

export const CHANGSHENG_STAGES_12: readonly ChangshengStageCode[] = [
  'changsheng',
  'muyu',
  'guandai',
  'linguan',
  'diwang',
  'shuai',
  'bing',
  'si',
  'mu',
  'jue',
  'tai',
  'yang',
] as const;

function resolveChangshengStartBranch(
  stemIdx: number,
  yinRule: ChangshengYinRule,
  coPalace: CoPalaceRule,
): { readonly startBranch: number; readonly direction: 1 | -1 } {
  const s = ((stemIdx % 10) + 10) % 10;
  // Yang start branches: Jia->Hai(11), Bing->Yin(2), Wu->Yin(2)/Shen(8), Geng->Si(5), Ren->Shen(8)
  const earthYangStart = coPalace === 'fire_earth_co_palace' ? 2 : 8;
  const earthYinStart = coPalace === 'fire_earth_co_palace' ? 9 : 3;

  const yangStarts: Readonly<Record<number, number>> = {
    0: 11,
    2: 2,
    4: earthYangStart,
    6: 5,
    8: 8,
  };
  const yinReverseStarts: Readonly<Record<number, number>> = {
    1: 6,
    3: 9,
    5: earthYinStart,
    7: 0,
    9: 3,
  };

  if (s % 2 === 0) {
    return { startBranch: yangStarts[s] ?? 11, direction: 1 };
  }
  if (yinRule === 'same_as_yang') {
    return { startBranch: yangStarts[s - 1] ?? 11, direction: 1 };
  }
  return { startBranch: yinReverseStarts[s] ?? 6, direction: -1 };
}

/** Derives 12 Growth Stage (十二长生) for `(stemIndex, branchIndex)` under explicit school rules */
export function deriveChangshengStage(
  stemIndex: number,
  branchIndex: number,
  options?: {
    readonly changshengYinRule?: ChangshengYinRule;
    readonly earthWaterCoPalace?: CoPalaceRule;
  },
): { readonly stageIndex: number; readonly stageCode: ChangshengStageCode } {
  const b = ((branchIndex % 12) + 12) % 12;
  const { startBranch, direction } = resolveChangshengStartBranch(
    stemIndex,
    options?.changshengYinRule ?? 'reverse_yin',
    options?.earthWaterCoPalace ?? 'fire_earth_co_palace',
  );
  const stageIndex = direction === 1 ? (b - startBranch + 12) % 12 : (startBranch - b + 12) % 12;
  return {
    stageIndex,
    stageCode: CHANGSHENG_STAGES_12[stageIndex] as ChangshengStageCode,
  };
}

/** Derives Five-Element Changsheng stage (五行长生, always forward, used by NaYin / LiuYao / ZiWei) */
export function deriveWuxingChangshengStage(
  wuxing: Wuxing,
  branchIndex: number,
  coPalace: CoPalaceRule = 'water_earth_co_palace',
): { readonly stageIndex: number; readonly stageCode: ChangshengStageCode } {
  const startMap: Readonly<Record<Wuxing, number>> = {
    wood: 11,
    fire: 2,
    earth: coPalace === 'water_earth_co_palace' ? 8 : 2,
    metal: 5,
    water: 8,
  };
  const b = ((branchIndex % 12) + 12) % 12;
  const stageIndex = (b - startMap[wuxing] + 12) % 12;
  return {
    stageIndex,
    stageCode: CHANGSHENG_STAGES_12[stageIndex] as ChangshengStageCode,
  };
}

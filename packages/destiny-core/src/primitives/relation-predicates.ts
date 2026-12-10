import { getStemMeta, getWuxingInteraction, type Wuxing } from './wuxing-ganzhi.js';

export type SanxingSubtype = 'ungrateful' | 'bullying' | 'uncivil' | 'self';
export type BanheSubtype = 'sheng_banhe' | 'mu_banhe' | 'gonghe';
export type AnheSubtype = 'tonglu' | 'canggan';
export type FanyinSubtype = 'tian_chong_di_chong' | 'tian_ke_di_chong';

const WUHE_ELEMENTS: readonly Wuxing[] = ['earth', 'metal', 'water', 'wood', 'fire'] as const;

/** Heavenly Stem Five-Combination (天干五合: 甲己土, 乙庚金, 丙辛水, 丁壬木, 戊癸火) */
export function detectStemWuhe(stemA: number, stemB: number): Wuxing | null {
  const a = ((stemA % 10) + 10) % 10;
  const b = ((stemB % 10) + 10) % 10;
  if (Math.abs(a - b) !== 5) {
    return null;
  }
  return WUHE_ELEMENTS[Math.min(a, b)] as Wuxing;
}

/** Heavenly Stem Four-Clash (天干四冲: 甲庚, 乙辛, 丙壬, 丁癸; Wu-Ji central earth has no four-clash) */
export function isStemSichong(stemA: number, stemB: number): boolean {
  const a = ((stemA % 10) + 10) % 10;
  const b = ((stemB % 10) + 10) % 10;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return hi - lo === 6 && lo <= 3;
}

export function isStemFuyin(stemA: number, stemB: number): boolean {
  return ((stemA % 10) + 10) % 10 === ((stemB % 10) + 10) % 10;
}

const LIUHE_WUXING_BY_MIN_BRANCH: Readonly<Record<number, Wuxing>> = {
  0: 'earth', // Zi-Chou
  2: 'wood', // Yin-Hai
  3: 'fire', // Mao-Xu
  4: 'metal', // Chen-You
  5: 'water', // Si-Shen
  6: 'fire', // Wu-Wei (Sun/Taiyin fire-earth)
};

/** Earthly Branch Six-Harmony (地支六合) */
export function detectBranchLiuhe(branchA: number, branchB: number): Wuxing | null {
  const a = ((branchA % 12) + 12) % 12;
  const b = ((branchB % 12) + 12) % 12;
  if (a === b || (a + b) % 12 !== 1) {
    return null;
  }
  return LIUHE_WUXING_BY_MIN_BRANCH[Math.min(a, b)] ?? null;
}

/** Earthly Branch Six-Clash (地支六冲: |a - b| === 6) */
export function isBranchLiuchong(branchA: number, branchB: number): boolean {
  const a = ((branchA % 12) + 12) % 12;
  const b = ((branchB % 12) + 12) % 12;
  return Math.abs(a - b) === 6;
}

/** Earthly Branch Six-Harm / Piercing (地支六害/穿: (a + b) % 12 === 7) */
export function isBranchLiuhai(branchA: number, branchB: number): boolean {
  const a = ((branchA % 12) + 12) % 12;
  const b = ((branchB % 12) + 12) % 12;
  return a !== b && (a + b) % 12 === 7;
}

/** Earthly Branch Six-Break (地支六破: 子酉, 丑辰, 寅亥, 卯午, 巳申, 未戌) */
export function isBranchLiupo(branchA: number, branchB: number): boolean {
  const a = ((branchA % 12) + 12) % 12;
  const b = ((branchB % 12) + 12) % 12;
  const partner = a % 2 === 0 ? (a + 9) % 12 : (a + 3) % 12;
  return b === partner;
}

/** Earthly Branch Hidden-Combination (地支暗合: 寅丑, 午亥, 卯申 通禄暗合; 子巳 藏干暗合) */
export function detectBranchAnhe(branchA: number, branchB: number): AnheSubtype | null {
  const a = ((branchA % 12) + 12) % 12;
  const b = ((branchB % 12) + 12) % 12;
  const key = `${Math.min(a, b)}-${Math.max(a, b)}`;
  if (key === '1-2' || key === '6-11' || key === '3-8') {
    return 'tonglu';
  }
  if (key === '0-5') {
    return 'canggan';
  }
  return null;
}

const SELF_XING_BRANCHES = new Set([4, 6, 9, 11]); // Chen, Wu, You, Hai
const UNGRATEFUL_SET = new Set([2, 5, 8]); // Yin, Si, Shen
const BULLYING_SET = new Set([1, 7, 10]); // Chou, Wei, Xu

/** Pairwise Punishment (无礼刑 子卯, 自刑 辰午酉亥, 无恩/恃势二支相刑) */
export function detectBranchPairXing(branchA: number, branchB: number): SanxingSubtype | null {
  const a = ((branchA % 12) + 12) % 12;
  const b = ((branchB % 12) + 12) % 12;
  if (a === b) {
    return SELF_XING_BRANCHES.has(a) ? 'self' : null;
  }
  if ((a === 0 && b === 3) || (a === 3 && b === 0)) {
    return 'uncivil';
  }
  if (UNGRATEFUL_SET.has(a) && UNGRATEFUL_SET.has(b)) {
    return 'ungrateful';
  }
  if (BULLYING_SET.has(a) && BULLYING_SET.has(b)) {
    return 'bullying';
  }
  return null;
}

const SANHE_FRAMES: readonly {
  readonly open: number;
  readonly cardinal: number;
  readonly grave: number;
  readonly wuxing: Wuxing;
}[] = [
  { open: 8, cardinal: 0, grave: 4, wuxing: 'water' },
  { open: 11, cardinal: 3, grave: 7, wuxing: 'wood' },
  { open: 2, cardinal: 6, grave: 10, wuxing: 'fire' },
  { open: 5, cardinal: 9, grave: 1, wuxing: 'metal' },
] as const;

/** Detects Half-Sanhe (生地半合 / 墓地半合) and Arching-Gonghe (拱合) */
export function detectBranchBanheOrGonghe(
  branchA: number,
  branchB: number,
): {
  readonly subKind: BanheSubtype;
  readonly targetWuxing: Wuxing;
  readonly archedBranch?: number;
} | null {
  const a = ((branchA % 12) + 12) % 12;
  const b = ((branchB % 12) + 12) % 12;
  if (a === b) {
    return null;
  }
  for (const frame of SANHE_FRAMES) {
    const pair = new Set([a, b]);
    if (pair.has(frame.open) && pair.has(frame.cardinal)) {
      return { subKind: 'sheng_banhe', targetWuxing: frame.wuxing };
    }
    if (pair.has(frame.cardinal) && pair.has(frame.grave)) {
      return { subKind: 'mu_banhe', targetWuxing: frame.wuxing };
    }
    if (pair.has(frame.open) && pair.has(frame.grave)) {
      return {
        subKind: 'gonghe',
        targetWuxing: frame.wuxing,
        archedBranch: frame.cardinal,
      };
    }
  }
  return null;
}

/** Complete Three-Harmony Triad (三合局: 申子辰水, 亥卯未木, 寅午戌火, 巳酉丑金) */
export function detectBranchSanheTriad(b1: number, b2: number, b3: number): Wuxing | null {
  const set = new Set([((b1 % 12) + 12) % 12, ((b2 % 12) + 12) % 12, ((b3 % 12) + 12) % 12]);
  if (set.size !== 3) {
    return null;
  }
  for (const frame of SANHE_FRAMES) {
    if (set.has(frame.open) && set.has(frame.cardinal) && set.has(frame.grave)) {
      return frame.wuxing;
    }
  }
  return null;
}

const SANHUI_FRAMES: readonly {
  readonly branches: readonly [number, number, number];
  readonly wuxing: Wuxing;
}[] = [
  { branches: [2, 3, 4], wuxing: 'wood' },
  { branches: [5, 6, 7], wuxing: 'fire' },
  { branches: [8, 9, 10], wuxing: 'metal' },
  { branches: [11, 0, 1], wuxing: 'water' },
] as const;

/** Complete Seasonal Directional Triad (三会方: 寅卯辰木, 巳午未火, 申酉戌金, 亥子丑水) */
export function detectBranchSanhuiTriad(b1: number, b2: number, b3: number): Wuxing | null {
  const set = new Set([((b1 % 12) + 12) % 12, ((b2 % 12) + 12) % 12, ((b3 % 12) + 12) % 12]);
  if (set.size !== 3) {
    return null;
  }
  for (const frame of SANHUI_FRAMES) {
    if (frame.branches.every((x) => set.has(x))) {
      return frame.wuxing;
    }
  }
  return null;
}

/** Complete Three-Punishment Triad (寅巳申无恩三刑全 / 丑戌未恃势三刑全) */
export function detectBranchSanxingTriad(
  b1: number,
  b2: number,
  b3: number,
): 'ungrateful' | 'bullying' | null {
  const set = new Set([((b1 % 12) + 12) % 12, ((b2 % 12) + 12) % 12, ((b3 % 12) + 12) % 12]);
  if (set.size !== 3) {
    return null;
  }
  if ([2, 5, 8].every((x) => set.has(x))) {
    return 'ungrateful';
  }
  if ([1, 7, 10].every((x) => set.has(x))) {
    return 'bullying';
  }
  return null;
}

export function isBranchFuyin(branchA: number, branchB: number): boolean {
  return ((branchA % 12) + 12) % 12 === ((branchB % 12) + 12) % 12;
}

/** Full Pillar Fuyin (柱伏吟: identical stem & branch across two distinct slots) */
export function isPillarFuyin(
  pillarA: { readonly stemIndex: number; readonly branchIndex: number },
  pillarB: { readonly stemIndex: number; readonly branchIndex: number },
): boolean {
  return (
    isStemFuyin(pillarA.stemIndex, pillarB.stemIndex) &&
    isBranchFuyin(pillarA.branchIndex, pillarB.branchIndex)
  );
}

/** Full Pillar Fanyin (柱反吟: 天冲地冲 or 天克地冲) */
export function detectPillarFanyin(
  pillarA: { readonly stemIndex: number; readonly branchIndex: number },
  pillarB: { readonly stemIndex: number; readonly branchIndex: number },
): FanyinSubtype | null {
  if (!isBranchLiuchong(pillarA.branchIndex, pillarB.branchIndex)) {
    return null;
  }
  if (isStemSichong(pillarA.stemIndex, pillarB.stemIndex)) {
    return 'tian_chong_di_chong';
  }
  const rel = getWuxingInteraction(
    getStemMeta(pillarA.stemIndex).wuxing,
    getStemMeta(pillarB.stemIndex).wuxing,
  );
  if (rel === 'controls' || rel === 'controlled_by') {
    return 'tian_ke_di_chong';
  }
  return null;
}

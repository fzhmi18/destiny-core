import { DestinyValidationError } from '../types/errors.js';
import type { Wuxing } from './wuxing-ganzhi.js';

export type TrigramCode = 'kun' | 'zhen' | 'kan' | 'dui' | 'gen' | 'li' | 'xun' | 'qian';

export interface TrigramMeta {
  /** 3-bit line mask (bit0 = bottom line, bit1 = middle, bit2 = top; 1 = yang, 0 = yin) */
  readonly mask3: number;
  readonly code: TrigramCode;
  readonly wuxing: Wuxing;
  /** Early Heaven (先天八卦) sequence number 1..8 (Qian=1..Kun=8) */
  readonly earlyHeavenNumber: number;
  /** Later Heaven Luoshu Palace (后天洛书九宫) number 1..9 (excluding 5) */
  readonly luoshuPalace: 1 | 2 | 3 | 4 | 6 | 7 | 8 | 9;
}

/** Indexed 0..7 directly by `mask3` (b0 + 2*b1 + 4*b2) */
export const TRIGRAMS_BY_MASK: readonly TrigramMeta[] = [
  { mask3: 0, code: 'kun', wuxing: 'earth', earlyHeavenNumber: 8, luoshuPalace: 2 },
  { mask3: 1, code: 'zhen', wuxing: 'wood', earlyHeavenNumber: 4, luoshuPalace: 3 },
  { mask3: 2, code: 'kan', wuxing: 'water', earlyHeavenNumber: 6, luoshuPalace: 1 },
  { mask3: 3, code: 'dui', wuxing: 'metal', earlyHeavenNumber: 2, luoshuPalace: 7 },
  { mask3: 4, code: 'gen', wuxing: 'earth', earlyHeavenNumber: 7, luoshuPalace: 8 },
  { mask3: 5, code: 'li', wuxing: 'fire', earlyHeavenNumber: 3, luoshuPalace: 9 },
  { mask3: 6, code: 'xun', wuxing: 'wood', earlyHeavenNumber: 5, luoshuPalace: 4 },
  { mask3: 7, code: 'qian', wuxing: 'metal', earlyHeavenNumber: 1, luoshuPalace: 6 },
] as const;

export function getTrigramByMask(mask3: number): TrigramMeta {
  return TRIGRAMS_BY_MASK[((mask3 % 8) + 8) % 8] as TrigramMeta;
}

export function getTrigramByEarlyHeavenNumber(num1To8: number): TrigramMeta {
  const n = ((((num1To8 - 1) % 8) + 8) % 8) + 1;
  const found = TRIGRAMS_BY_MASK.find((t) => t.earlyHeavenNumber === n);
  return found as TrigramMeta;
}

export type EightPalaceGeneration =
  | 'ben_gong'
  | 'one_shi'
  | 'two_shi'
  | 'three_shi'
  | 'four_shi'
  | 'five_shi'
  | 'you_hun'
  | 'gui_hun';

export interface HexagramDescriptor {
  /** 6-bit mask [0..63]: bits 0..2 = lower trigram (lines 1..3), bits 3..5 = upper trigram (lines 4..6) */
  readonly mask6: number;
  readonly lowerTrigram: TrigramMeta;
  readonly upperTrigram: TrigramMeta;
  readonly palaceTrigram: TrigramMeta;
  readonly wuxing: Wuxing;
  readonly generation: EightPalaceGeneration;
  readonly shiLine: 1 | 2 | 3 | 4 | 5 | 6;
  readonly yingLine: 1 | 2 | 3 | 4 | 5 | 6;
}

/** Composes a 6-bit hexagram mask [0..63] from lower and upper 3-bit trigram masks */
export function composeHexagramMask(lowerMask3: number, upperMask3: number): number {
  return (lowerMask3 & 7) | ((upperMask3 & 7) << 3);
}

/** Resolves Jing Fang Eight-Palace metadata, Shi/Ying lines, and Palace Wuxing for any 6-bit hexagram */
export function describeHexagram(mask6: number): HexagramDescriptor {
  const m = mask6 & 63;
  const lower = m & 7;
  const upper = (m >> 3) & 7;
  const diff = lower ^ upper;

  const table: Readonly<
    Record<
      number,
      {
        gen: EightPalaceGeneration;
        shi: 1 | 2 | 3 | 4 | 5 | 6;
        ying: 1 | 2 | 3 | 4 | 5 | 6;
        palace: number;
      }
    >
  > = {
    0: { gen: 'ben_gong', shi: 6, ying: 3, palace: upper },
    1: { gen: 'one_shi', shi: 1, ying: 4, palace: upper },
    3: { gen: 'two_shi', shi: 2, ying: 5, palace: upper },
    7: { gen: 'three_shi', shi: 3, ying: 6, palace: upper },
    6: { gen: 'four_shi', shi: 4, ying: 1, palace: lower ^ 7 },
    4: { gen: 'five_shi', shi: 5, ying: 2, palace: lower ^ 7 },
    5: { gen: 'you_hun', shi: 4, ying: 1, palace: lower ^ 7 },
    2: { gen: 'gui_hun', shi: 3, ying: 6, palace: lower },
  };

  const entry = table[diff] as {
    gen: EightPalaceGeneration;
    shi: 1 | 2 | 3 | 4 | 5 | 6;
    ying: 1 | 2 | 3 | 4 | 5 | 6;
    palace: number;
  };
  const palaceTrigram = getTrigramByMask(entry.palace);

  return {
    mask6: m,
    lowerTrigram: getTrigramByMask(lower),
    upperTrigram: getTrigramByMask(upper),
    palaceTrigram,
    wuxing: palaceTrigram.wuxing,
    generation: entry.gen,
    shiLine: entry.shi,
    yingLine: entry.ying,
  };
}

/** Applies moving lines (1..6) to produce the transformed hexagram (之卦) */
export function transformHexagramLines(mask6: number, movingLines1To6: readonly number[]): number {
  let next = mask6 & 63;
  for (const line of movingLines1To6) {
    if (line < 1 || line > 6) {
      throw new DestinyValidationError(
        'ERR_OUT_OF_RANGE',
        `Hexagram line index ${line} out of [1, 6].`,
      );
    }
    next ^= 1 << (line - 1);
  }
  return next;
}

/** Nuclear hexagram (互卦): lines 2,3,4 form lower trigram; lines 3,4,5 form upper trigram */
export function nuclearHexagramMask(mask6: number): number {
  const m = mask6 & 63;
  const lower = (m >> 1) & 7;
  const upper = (m >> 2) & 7;
  return composeHexagramMask(lower, upper);
}

/** Opposite/Complement hexagram (错卦): inverts all 6 lines */
export function oppositeHexagramMask(mask6: number): number {
  return ~mask6 & 63;
}

/** Overturned/Inverted hexagram (综卦): reverses line order 1..6 -> 6..1 */
export function invertedHexagramMask(mask6: number): number {
  const m = mask6 & 63;
  let rev = 0;
  for (let i = 0; i < 6; i += 1) {
    if ((m >> i) & 1) {
      rev |= 1 << (5 - i);
    }
  }
  return rev;
}

export interface TwelvePalaceTopology {
  readonly palaceIndex: number;
  readonly oppositePalace: number;
  readonly trinePalaces: readonly [number, number];
  readonly sanfangSizheng: readonly [number, number, number, number];
  readonly adjacentClamp: readonly [number, number];
  readonly sixHarmonyPalace: number;
}

/** Computes 12-Palace ring geometry (对宫 / 三方四正 / 邻宫夹辅 / 六合暗合宫) */
export function getTwelvePalaceTopology(palaceBranchIndex: number): TwelvePalaceTopology {
  const p = ((palaceBranchIndex % 12) + 12) % 12;
  const oppositePalace = (p + 6) % 12;
  const trine1 = (p + 4) % 12;
  const trine2 = (p + 8) % 12;
  return {
    palaceIndex: p,
    oppositePalace,
    trinePalaces: [trine1, trine2],
    sanfangSizheng: [p, trine1, trine2, oppositePalace],
    adjacentClamp: [(p + 11) % 12, (p + 1) % 12],
    sixHarmonyPalace: (1 - p + 12) % 12,
  };
}

export type SixteenRingSlotCode =
  | 'zi'
  | 'chou'
  | 'gen'
  | 'yin'
  | 'mao'
  | 'chen'
  | 'xun'
  | 'si'
  | 'wu'
  | 'wei'
  | 'kun'
  | 'shen'
  | 'you'
  | 'xu'
  | 'qian'
  | 'hai';

export interface SixteenDeityNode {
  readonly ringIndex: number;
  readonly slotCode: SixteenRingSlotCode;
  readonly deityCode: string;
  readonly isCornerTrigram: boolean;
}

/** 16-Deity Celestial Ring (十六神周天拓扑) used by Taiyi Shenshu (12 Branches + 4 Corner Trigrams) */
export const SIXTEEN_DEITY_RING: readonly SixteenDeityNode[] = [
  { ringIndex: 0, slotCode: 'zi', deityCode: 'diyi', isCornerTrigram: false },
  { ringIndex: 1, slotCode: 'chou', deityCode: 'tianyi', isCornerTrigram: false },
  { ringIndex: 2, slotCode: 'gen', deityCode: 'hede', isCornerTrigram: true },
  { ringIndex: 3, slotCode: 'yin', deityCode: 'yinyang', isCornerTrigram: false },
  { ringIndex: 4, slotCode: 'mao', deityCode: 'gaocong', isCornerTrigram: false },
  { ringIndex: 5, slotCode: 'chen', deityCode: 'taiyang', isCornerTrigram: false },
  { ringIndex: 6, slotCode: 'xun', deityCode: 'daze', isCornerTrigram: true },
  { ringIndex: 7, slotCode: 'si', deityCode: 'dashen', isCornerTrigram: false },
  { ringIndex: 8, slotCode: 'wu', deityCode: 'dawei', isCornerTrigram: false },
  { ringIndex: 9, slotCode: 'wei', deityCode: 'tiandao', isCornerTrigram: false },
  { ringIndex: 10, slotCode: 'kun', deityCode: 'dawu', isCornerTrigram: true },
  { ringIndex: 11, slotCode: 'shen', deityCode: 'wude', isCornerTrigram: false },
  { ringIndex: 12, slotCode: 'you', deityCode: 'taicu', isCornerTrigram: false },
  { ringIndex: 13, slotCode: 'xu', deityCode: 'yin_master', isCornerTrigram: false },
  { ringIndex: 14, slotCode: 'qian', deityCode: 'yangde', isCornerTrigram: true },
  { ringIndex: 15, slotCode: 'hai', deityCode: 'dayi', isCornerTrigram: false },
] as const;

export function stepSixteenDeityRing(startIndex: number, steps: number): SixteenDeityNode {
  const idx = (((startIndex + steps) % 16) + 16) % 16;
  return SIXTEEN_DEITY_RING[idx] as SixteenDeityNode;
}

export function oppositeSixteenDeityRing(ringIndex: number): SixteenDeityNode {
  return stepSixteenDeityRing(ringIndex, 8);
}

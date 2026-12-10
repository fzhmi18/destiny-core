import type { Wuxing } from '../../primitives/index.js';

export interface BuiltinCharacterMeta {
  readonly char: string;
  readonly radical: string;
  readonly wuxing: Wuxing;
  readonly kangxiStrokes: number;
}

/** Public-domain Kangxi Radical -> Five-Element structural mapping */
export const RADICAL_WUXING_MAP: Readonly<Record<string, Wuxing>> = {
  木: 'wood',
  艹: 'wood',
  竹: 'wood',
  禾: 'wood',
  米: 'wood',
  糸: 'wood',
  纟: 'wood',
  衣: 'wood',
  衤: 'wood',
  巾: 'wood',
  火: 'fire',
  灬: 'fire',
  日: 'fire',
  光: 'fire',
  心: 'fire',
  忄: 'fire',
  目: 'fire',
  言: 'fire',
  讠: 'fire',
  丙: 'fire',
  土: 'earth',
  山: 'earth',
  石: 'earth',
  田: 'earth',
  王: 'earth',
  玉: 'earth',
  阜: 'earth',
  阝: 'earth',
  广: 'earth',
  宀: 'earth',
  金: 'metal',
  钅: 'metal',
  刂: 'metal',
  刀: 'metal',
  戈: 'metal',
  斤: 'metal',
  酉: 'metal',
  页: 'metal',
  辛: 'metal',
  水: 'water',
  氵: 'water',
  冫: 'water',
  雨: 'water',
  云: 'water',
  子: 'water',
  辶: 'water',
  彳: 'water',
  月: 'water',
};

/** Built-in public-domain Kangxi stroke & radical Wuxing sample dictionary for personal/brand naming */
export const BUILTIN_NAMING_CHARS: Readonly<Record<string, BuiltinCharacterMeta>> = {
  // Common Surnames
  李: { char: '李', radical: '木', wuxing: 'wood', kangxiStrokes: 7 },
  王: { char: '王', radical: '王', wuxing: 'earth', kangxiStrokes: 4 },
  张: { char: '张', radical: '弓', wuxing: 'fire', kangxiStrokes: 11 },
  刘: { char: '刘', radical: '刂', wuxing: 'metal', kangxiStrokes: 15 },
  陈: { char: '陈', radical: '阝', wuxing: 'fire', kangxiStrokes: 16 },
  杨: { char: '杨', radical: '木', wuxing: 'wood', kangxiStrokes: 13 },
  赵: { char: '赵', radical: '走', wuxing: 'fire', kangxiStrokes: 14 },
  黄: { char: '黄', radical: '黄', wuxing: 'earth', kangxiStrokes: 12 },
  周: { char: '周', radical: '口', wuxing: 'metal', kangxiStrokes: 8 },
  吴: { char: '吴', radical: '口', wuxing: 'wood', kangxiStrokes: 7 },
  林: { char: '林', radical: '木', wuxing: 'wood', kangxiStrokes: 8 },
  苏: { char: '苏', radical: '艹', wuxing: 'wood', kangxiStrokes: 22 },
  沈: { char: '沈', radical: '氵', wuxing: 'water', kangxiStrokes: 8 },
  江: { char: '江', radical: '氵', wuxing: 'water', kangxiStrokes: 7 },
  金: { char: '金', radical: '金', wuxing: 'metal', kangxiStrokes: 8 },
  // Wood Given/Brand Characters
  森: { char: '森', radical: '木', wuxing: 'wood', kangxiStrokes: 12 },
  柏: { char: '柏', radical: '木', wuxing: 'wood', kangxiStrokes: 9 },
  松: { char: '松', radical: '木', wuxing: 'wood', kangxiStrokes: 18 },
  楠: { char: '楠', radical: '木', wuxing: 'wood', kangxiStrokes: 13 },
  梓: { char: '梓', radical: '木', wuxing: 'wood', kangxiStrokes: 11 },
  荣: { char: '荣', radical: '艹', wuxing: 'wood', kangxiStrokes: 14 },
  芳: { char: '芳', radical: '艹', wuxing: 'wood', kangxiStrokes: 10 },
  茗: { char: '茗', radical: '艹', wuxing: 'wood', kangxiStrokes: 12 },
  景: { char: '景', radical: '日', wuxing: 'wood', kangxiStrokes: 12 },
  嘉: { char: '嘉', radical: '口', wuxing: 'wood', kangxiStrokes: 14 },
  // Fire Given/Brand Characters
  炎: { char: '炎', radical: '火', wuxing: 'fire', kangxiStrokes: 8 },
  煜: { char: '煜', radical: '火', wuxing: 'fire', kangxiStrokes: 13 },
  炜: { char: '炜', radical: '火', wuxing: 'fire', kangxiStrokes: 13 },
  昕: { char: '昕', radical: '日', wuxing: 'fire', kangxiStrokes: 8 },
  明: { char: '明', radical: '日', wuxing: 'fire', kangxiStrokes: 8 },
  曜: { char: '曜', radical: '日', wuxing: 'fire', kangxiStrokes: 18 },
  晨: { char: '晨', radical: '日', wuxing: 'fire', kangxiStrokes: 11 },
  昭: { char: '昭', radical: '日', wuxing: 'fire', kangxiStrokes: 9 },
  灵: { char: '灵', radical: '火', wuxing: 'fire', kangxiStrokes: 24 },
  智: { char: '智', radical: '日', wuxing: 'fire', kangxiStrokes: 12 },
  // Earth Given/Brand Characters
  坤: { char: '坤', radical: '土', wuxing: 'earth', kangxiStrokes: 8 },
  城: { char: '城', radical: '土', wuxing: 'earth', kangxiStrokes: 10 },
  培: { char: '培', radical: '土', wuxing: 'earth', kangxiStrokes: 11 },
  宇: { char: '宇', radical: '宀', wuxing: 'earth', kangxiStrokes: 6 },
  安: { char: '安', radical: '宀', wuxing: 'earth', kangxiStrokes: 6 },
  岚: { char: '岚', radical: '山', wuxing: 'earth', kangxiStrokes: 12 },
  岳: { char: '岳', radical: '山', wuxing: 'earth', kangxiStrokes: 17 },
  远: { char: '远', radical: '辶', wuxing: 'earth', kangxiStrokes: 17 },
  维: { char: '维', radical: '纟', wuxing: 'earth', kangxiStrokes: 14 },
  衡: { char: '衡', radical: '彳', wuxing: 'earth', kangxiStrokes: 16 },
  // Metal Given/Brand Characters
  铭: { char: '铭', radical: '钅', wuxing: 'metal', kangxiStrokes: 14 },
  钧: { char: '钧', radical: '钅', wuxing: 'metal', kangxiStrokes: 12 },
  锋: { char: '锋', radical: '钅', wuxing: 'metal', kangxiStrokes: 15 },
  锦: { char: '锦', radical: '钅', wuxing: 'metal', kangxiStrokes: 16 },
  锐: { char: '锐', radical: '钅', wuxing: 'metal', kangxiStrokes: 15 },
  瑞: { char: '瑞', radical: '王', wuxing: 'metal', kangxiStrokes: 14 },
  瑜: { char: '瑜', radical: '王', wuxing: 'metal', kangxiStrokes: 14 },
  诚: { char: '诚', radical: '讠', wuxing: 'metal', kangxiStrokes: 14 },
  修: { char: '修', radical: '亻', wuxing: 'metal', kangxiStrokes: 10 },
  骏: { char: '骏', radical: '马', wuxing: 'metal', kangxiStrokes: 17 },
  // Water Given/Brand Characters
  泽: { char: '泽', radical: '氵', wuxing: 'water', kangxiStrokes: 17 },
  涵: { char: '涵', radical: '氵', wuxing: 'water', kangxiStrokes: 12 },
  清: { char: '清', radical: '氵', wuxing: 'water', kangxiStrokes: 12 },
  浩: { char: '浩', radical: '氵', wuxing: 'water', kangxiStrokes: 11 },
  澜: { char: '澜', radical: '氵', wuxing: 'water', kangxiStrokes: 21 },
  沐: { char: '沐', radical: '氵', wuxing: 'water', kangxiStrokes: 8 },
  霖: { char: '霖', radical: '雨', wuxing: 'water', kangxiStrokes: 16 },
  雪: { char: '雪', radical: '雨', wuxing: 'water', kangxiStrokes: 11 },
  云: { char: '云', radical: '云', wuxing: 'water', kangxiStrokes: 12 },
  博: { char: '博', radical: '十', wuxing: 'water', kangxiStrokes: 12 },
};

/** Public-domain 1..81 Sancai Wuge auspicious numbers */
export const AUSPICIOUS_81_NUMBERS: ReadonlySet<number> = new Set([
  1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33, 35, 37, 39, 41, 45, 47,
  48, 52, 57, 61, 63, 65, 67, 68, 81,
]);

const WUGE_DIGIT_WUXING: readonly Wuxing[] = [
  'water',
  'wood',
  'wood',
  'fire',
  'fire',
  'earth',
  'earth',
  'metal',
  'metal',
  'water',
];

/** Wuge unit digit -> Wuxing (1,2 Wood; 3,4 Fire; 5,6 Earth; 7,8 Metal; 9,0 Water) */
export function wugeDigitToWuxing(num: number): Wuxing {
  const mod = ((num % 10) + 10) % 10;
  return WUGE_DIGIT_WUXING[mod] as Wuxing;
}

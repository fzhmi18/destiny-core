import type { SolarTermCode } from '../../kernel/index.js';
import type { Wuxing } from '../../primitives/index.js';
export const QIMEN_BUREAUS: Record<SolarTermCode, readonly [number, number, number]> = {
  dongzhi: [1, 7, 4],
  xiaohan: [2, 8, 5],
  dahan: [3, 9, 6],
  lichun: [8, 5, 2],
  yushui: [9, 6, 3],
  jingzhe: [1, 7, 4],
  chunfen: [3, 9, 6],
  qingming: [4, 1, 7],
  guyu: [5, 2, 8],
  lixia: [4, 1, 7],
  xiaoman: [5, 2, 8],
  mangzhong: [6, 3, 9],
  xiazhi: [9, 3, 6],
  xiaoshu: [8, 2, 5],
  dashu: [7, 1, 4],
  liqiu: [2, 5, 8],
  chushu: [1, 4, 7],
  bailu: [9, 3, 6],
  qiufen: [7, 1, 4],
  hanlu: [6, 9, 3],
  shuangjiang: [5, 8, 2],
  lidong: [6, 9, 3],
  xiaoxue: [5, 8, 2],
  daxue: [4, 7, 1],
};
export const RING = [1, 8, 3, 4, 9, 2, 7, 6];
export const INSTRUMENTS = [4, 5, 6, 7, 8, 9, 3, 2, 1];
export const PALACE_ELEMENT: Record<number, Wuxing> = {
  1: 'water',
  2: 'earth',
  3: 'wood',
  4: 'wood',
  5: 'earth',
  6: 'metal',
  7: 'metal',
  8: 'earth',
  9: 'fire',
};
export const STAR_HOME: Record<number, string> = {
  1: 'peng',
  2: 'rui',
  3: 'chong',
  4: 'fu',
  5: 'qin',
  6: 'xin',
  7: 'zhu',
  8: 'ren',
  9: 'ying',
};
export const GATE_HOME: Record<number, string> = {
  1: 'rest',
  2: 'death',
  3: 'injury',
  4: 'concealment',
  6: 'open',
  7: 'alarm',
  8: 'life',
  9: 'scenery',
};
export const SPIRITS = ['chief', 'snake', 'yin', 'harmony', 'tiger', 'tortoise', 'earth', 'heaven'];
export const PALACE_BRANCHES: Record<number, readonly number[]> = {
  1: [0],
  2: [7, 8],
  3: [3],
  4: [4, 5],
  5: [],
  6: [10, 11],
  7: [9],
  8: [1, 2],
  9: [6],
};
export const STEM_GRAVE = [7, 10, 10, 1, 10, 1, 1, 4, 4, 7];
export const PUNISHMENT: Record<number, number> = { 4: 3, 5: 2, 6: 8, 7: 9, 8: 4, 9: 4 };

export const QIMEN_HALF_TERMS: Readonly<Record<'dongzhi' | 'xiazhi', readonly SolarTermCode[]>> = {
  dongzhi: [
    'dongzhi',
    'xiaohan',
    'dahan',
    'lichun',
    'yushui',
    'jingzhe',
    'chunfen',
    'qingming',
    'guyu',
    'lixia',
    'xiaoman',
    'mangzhong',
  ],
  xiazhi: [
    'xiazhi',
    'xiaoshu',
    'dashu',
    'liqiu',
    'chushu',
    'bailu',
    'qiufen',
    'hanlu',
    'shuangjiang',
    'lidong',
    'xiaoxue',
    'daxue',
  ],
};

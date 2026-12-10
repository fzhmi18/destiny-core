import {
  makeQtEntry,
  QIONGTONG_WOOD_FIRE_48,
  type QiongtongGridEntry,
} from './qiongtong-wood-fire.registry.js';

export const QIONGTONG_EARTH_METAL_WATER_72: readonly QiongtongGridEntry[] = [
  // Wu Earth (12 months)
  makeQtEntry('wu', 'yin', 'high', ['bing', 'jia'], ['gui'], ['ren']),
  makeQtEntry('wu', 'mao', 'moderate', ['bing', 'jia'], ['gui'], ['yi']),
  makeQtEntry('wu', 'chen', 'moderate', ['jia', 'bing'], ['gui'], ['geng', 'xin']),
  makeQtEntry('wu', 'si', 'high', ['jia', 'gui'], ['bing'], ['wu', 'ding']),
  makeQtEntry('wu', 'wu', 'extreme', ['ren', 'jia'], ['bing', 'gui'], ['wu', 'ding']),
  makeQtEntry('wu', 'wei', 'high', ['gui', 'bing'], ['jia'], ['wu', 'ji']),
  makeQtEntry('wu', 'shen', 'moderate', ['bing', 'gui'], ['jia'], ['geng']),
  makeQtEntry('wu', 'you', 'moderate', ['bing', 'gui'], ['jia'], ['xin']),
  makeQtEntry('wu', 'xu', 'high', ['jia', 'bing'], ['gui'], ['geng', 'xin']),
  makeQtEntry('wu', 'hai', 'high', ['jia', 'bing'], ['wu'], ['ren', 'gui']),
  makeQtEntry('wu', 'zi', 'extreme', ['bing', 'jia'], ['wu'], ['gui', 'ren']),
  makeQtEntry('wu', 'chou', 'extreme', ['bing', 'jia'], [], ['gui', 'xin']),

  // Ji Earth (12 months)
  makeQtEntry('ji', 'yin', 'high', ['bing'], ['geng', 'jia', 'gui'], ['yi']),
  makeQtEntry('ji', 'mao', 'moderate', ['jia', 'gui'], ['bing'], ['yi']),
  makeQtEntry('ji', 'chen', 'moderate', ['bing', 'gui'], ['jia'], ['wu']),
  makeQtEntry('ji', 'si', 'high', ['gui', 'bing'], ['xin'], ['ding', 'wu']),
  makeQtEntry('ji', 'wu', 'extreme', ['gui', 'bing'], ['xin'], ['ding', 'wu']),
  makeQtEntry('ji', 'wei', 'high', ['gui', 'bing'], ['xin'], ['wu']),
  makeQtEntry('ji', 'shen', 'moderate', ['bing', 'gui'], [], ['geng']),
  makeQtEntry('ji', 'you', 'moderate', ['bing', 'gui'], [], ['xin']),
  makeQtEntry('ji', 'xu', 'high', ['jia', 'bing'], ['gui'], ['wu']),
  makeQtEntry('ji', 'hai', 'high', ['bing', 'jia'], ['wu'], ['ren', 'gui']),
  makeQtEntry('ji', 'zi', 'extreme', ['bing', 'jia'], ['wu'], ['gui', 'ren']),
  makeQtEntry('ji', 'chou', 'extreme', ['bing', 'jia'], ['wu'], ['gui', 'ren']),

  // Geng Metal (12 months)
  makeQtEntry('geng', 'yin', 'high', ['wu', 'jia'], ['bing', 'ding', 'ren'], ['gui']),
  makeQtEntry('geng', 'mao', 'moderate', ['ding', 'jia'], ['geng', 'bing'], ['gui']),
  makeQtEntry('geng', 'chen', 'moderate', ['jia', 'ding'], ['ren', 'gui'], ['ji', 'wu']),
  makeQtEntry('geng', 'si', 'high', ['ren', 'wu'], ['bing', 'ding'], ['gui']),
  makeQtEntry('geng', 'wu', 'extreme', ['ren'], ['gui', 'geng', 'xin'], ['bing', 'ding']),
  makeQtEntry('geng', 'wei', 'high', ['ding', 'jia'], ['ren'], ['wu', 'ji']),
  makeQtEntry('geng', 'shen', 'mild', ['ding', 'jia'], [], ['ren', 'gui']),
  makeQtEntry('geng', 'you', 'moderate', ['ding', 'jia'], ['bing'], ['gui', 'ji']),
  makeQtEntry('geng', 'xu', 'high', ['jia', 'ren'], ['ding'], ['wu', 'ji']),
  makeQtEntry('geng', 'hai', 'high', ['ding', 'bing'], ['jia'], ['gui', 'ren']),
  makeQtEntry('geng', 'zi', 'extreme', ['ding', 'jia'], ['bing'], ['gui', 'ren']),
  makeQtEntry('geng', 'chou', 'extreme', ['bing', 'ding'], ['jia'], ['gui', 'ji']),

  // Xin Metal (12 months)
  makeQtEntry('xin', 'yin', 'high', ['ji', 'ren'], ['geng'], ['ding']),
  makeQtEntry('xin', 'mao', 'moderate', ['ren', 'jia'], ['geng'], ['wu', 'ji', 'ding']),
  makeQtEntry('xin', 'chen', 'moderate', ['ren', 'jia'], [], ['wu', 'ji']),
  makeQtEntry('xin', 'si', 'high', ['ren', 'jia'], ['gui', 'geng'], ['bing', 'ding']),
  makeQtEntry('xin', 'wu', 'extreme', ['ren', 'ji'], ['gui'], ['bing', 'ding', 'wu']),
  makeQtEntry('xin', 'wei', 'high', ['ren', 'geng'], ['jia'], ['wu', 'ding']),
  makeQtEntry('xin', 'shen', 'mild', ['ren', 'jia'], ['wu'], ['ji']),
  makeQtEntry('xin', 'you', 'mild', ['ren', 'jia'], ['ding'], ['wu', 'ji']),
  makeQtEntry('xin', 'xu', 'high', ['ren', 'jia'], [], ['wu', 'ding']),
  makeQtEntry('xin', 'hai', 'high', ['ren', 'bing'], ['wu'], ['gui']),
  makeQtEntry('xin', 'zi', 'extreme', ['bing', 'ren'], ['wu', 'jia'], ['gui']),
  makeQtEntry('xin', 'chou', 'extreme', ['bing', 'ren'], ['wu', 'jia'], ['ji', 'gui']),

  // Ren Water (12 months)
  makeQtEntry('ren', 'yin', 'high', ['geng', 'bing'], ['wu'], ['ji', 'ding']),
  makeQtEntry('ren', 'mao', 'moderate', ['wu', 'xin'], ['geng'], ['yi', 'ji']),
  makeQtEntry('ren', 'chen', 'moderate', ['jia', 'geng'], [], ['wu', 'ji']),
  makeQtEntry('ren', 'si', 'high', ['ren', 'xin'], ['geng', 'gui'], ['bing', 'ding']),
  makeQtEntry('ren', 'wu', 'extreme', ['gui', 'geng'], ['xin'], ['bing', 'wu']),
  makeQtEntry('ren', 'wei', 'high', ['xin', 'jia'], ['gui'], ['wu', 'ji']),
  makeQtEntry('ren', 'shen', 'mild', ['wu', 'ding'], [], ['geng', 'gui']),
  makeQtEntry('ren', 'you', 'moderate', ['jia', 'geng'], ['xin'], ['wu', 'ji']),
  makeQtEntry('ren', 'xu', 'high', ['jia', 'bing'], ['geng'], ['wu', 'ji']),
  makeQtEntry('ren', 'hai', 'high', ['wu', 'bing'], ['geng'], ['gui']),
  makeQtEntry('ren', 'zi', 'extreme', ['wu', 'bing'], [], ['gui', 'ren']),
  makeQtEntry('ren', 'chou', 'extreme', ['bing', 'jia'], ['ding'], ['gui', 'ji']),

  // Gui Water (12 months)
  makeQtEntry('gui', 'yin', 'high', ['xin', 'bing'], ['geng'], ['wu', 'ji']),
  makeQtEntry('gui', 'mao', 'moderate', ['geng', 'xin'], [], ['wu', 'ji']),
  makeQtEntry('gui', 'chen', 'moderate', ['bing', 'xin'], ['jia'], ['wu', 'ji']),
  makeQtEntry('gui', 'si', 'high', ['xin'], ['geng', 'ren'], ['ding', 'wu']),
  makeQtEntry('gui', 'wu', 'extreme', ['geng', 'xin'], ['ren', 'gui'], ['bing', 'ding', 'wu']),
  makeQtEntry('gui', 'wei', 'high', ['geng', 'xin'], ['ren', 'gui'], ['wu', 'ji']),
  makeQtEntry('gui', 'shen', 'mild', ['ding'], ['jia'], ['ren']),
  makeQtEntry('gui', 'you', 'moderate', ['xin', 'bing'], [], ['wu', 'ji']),
  makeQtEntry('gui', 'xu', 'high', ['xin', 'jia'], ['ren', 'gui'], ['wu']),
  makeQtEntry('gui', 'hai', 'high', ['geng', 'xin'], ['wu', 'ding'], ['gui']),
  makeQtEntry('gui', 'zi', 'extreme', ['bing', 'xin'], ['wu'], ['gui', 'ren']),
  makeQtEntry('gui', 'chou', 'extreme', ['bing', 'ding'], ['wu'], ['ji', 'gui']),
];

export const QIONGTONG_120_MAP: ReadonlyMap<string, QiongtongGridEntry> = new Map(
  [...QIONGTONG_WOOD_FIRE_48, ...QIONGTONG_EARTH_METAL_WATER_72].map((e) => [e.gridKey, e]),
);

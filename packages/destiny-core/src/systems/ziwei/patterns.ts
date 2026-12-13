import { DestinyValidationError } from '../../types/errors.js';
import type { IztroChart } from './adapter.js';
import { lookupSixtySystem } from './sixty-systems.js';

export interface ZiweiPatternAudit {
  readonly code: string;
  readonly prerequisitesMet: boolean;
  readonly breakers: readonly string[];
  readonly status: 'absent' | 'candidate' | 'impaired_candidate';
  readonly evidencePalaceIndices: readonly number[];
  readonly sourceSection: string;
}
/** Explicit sufficient-condition candidates. Historical readings are never predictions. */
export function auditZiweiPatterns(chart: IztroChart) {
  const life = chart.palaces.find((p) => p.name === '命宫');
  if (!life) throw new DestinyValidationError('ERR_MISSING_EVIDENCE', 'Missing life palace.');
  const indices = [0, 4, 6, 8].map((offset) => (life.index + offset) % 12);
  const surrounding = chart.palaces.filter((p) => indices.includes(p.index));
  const all = surrounding.flatMap((p) => [...p.majorStars, ...p.minorStars]);
  const names = all.map((s) => String(s.name));
  const breakers = all
    .filter(
      (s) =>
        ['擎羊', '陀罗', '火星', '铃星', '地空', '地劫'].includes(s.name) || s.mutagen === '忌',
    )
    .map((s) => String(s.name));
  const has = (name: string) => life.majorStars.some((s) => s.name === name);
  const flanks = [chart.palaces[(life.index + 11) % 12], chart.palaces[(life.index + 1) % 12]];
  const leftRight = flanks.map((p) =>
    [...(p?.majorStars ?? []), ...(p?.minorStars ?? [])].map((s) => String(s.name)),
  );
  const pairedFlanks = (a: string, b: string) =>
    (leftRight[0]?.includes(a) && leftRight[1]?.includes(b)) ||
    (leftRight[0]?.includes(b) && leftRight[1]?.includes(a));
  const conditions: readonly (readonly [string, boolean, string])[] = [
    ['ri_li_zhong_tian', has('太阳') && life.earthlyBranch === '午', 'vol1-tao-shu-fu'],
    ['shui_cheng_gui_e', has('太阴') && life.earthlyBranch === '子', 'vol1-tao-shu-fu'],
    ['fu_bi_jia_di', has('紫微') && Boolean(pairedFlanks('左辅', '右弼')), 'vol1-tao-shu-fu'],
    [
      'san_qi_jia_hui',
      ['禄', '权', '科'].every((kind) => all.some((s) => s.mutagen === kind)),
      'vol1-san-qi',
    ],
    [
      'fu_xiang_chao_yuan',
      ['天府', '天相'].every((star) => names.includes(star)) && !has('天府') && !has('天相'),
      'vol1-fu-xiang',
    ],
  ];
  const patterns: ZiweiPatternAudit[] = conditions.map(
    ([code, prerequisitesMet, sourceSection]) => ({
      code,
      prerequisitesMet,
      breakers: prerequisitesMet ? breakers : [],
      status: patternStatus(prerequisitesMet, breakers),
      evidencePalaceIndices: indices,
      sourceSection,
    }),
  );
  return {
    patterns,
    coverage: 'partial_registry',
    structuralFamilies: [
      ['天机', '太阴', '天同', '天梁'],
      ['七杀', '破军', '贪狼'],
    ].map((stars) => ({ stars, present: stars.every((s) => names.includes(s)) })),
    sixtySystems: chart.palaces.map((p) => ({
      palaceIndex: p.index,
      system: lookupSixtySystem(
        p.index,
        p.majorStars.filter((s) => s.type === 'major').map((s) => String(s.name)),
      ),
    })),
  };
}
function patternStatus(met: boolean, breakers: readonly string[]): ZiweiPatternAudit['status'] {
  if (!met) return 'absent';
  return breakers.length ? 'impaired_candidate' : 'candidate';
}

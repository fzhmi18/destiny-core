import { DestinyValidationError } from 'destiny-core/types';
import type { RawCanonEntryZh } from '../index.js';
const SYMBOLS = [
  ['贪狼', '官贵学业', '漂泊耗失'],
  ['巨门', '田产积蓄', '病符阻滞'],
  ['禄存', '进取升迁', '争斗词讼'],
  ['文曲', '文名科甲', '情事纠缠'],
  ['廉贞', '中枢权威', '动荡灾病'],
  ['武曲', '权柄功名', '孤克损伤'],
  ['破军', '口才交易', '盗损口舌'],
  ['左辅', '田产财禄', '少男阻损'],
  ['右弼', '喜庆声誉', '火患目疾'],
] as const;
const entries: Record<string, RawCanonEntryZh> = {};
for (let m = 1; m <= 9; m++)
  for (let w = 1; w <= 9; w++) {
    const mountain = SYMBOLS[m - 1];
    const water = SYMBOLS[w - 1];
    if (!mountain || !water)
      throw new DestinyValidationError('ERR_INVALID_PROVENANCE', 'Missing star symbol.');
    const clauseKey = `fengshui:pair.${m}_${w}` as const;
    entries[clauseKey] = {
      clauseKey,
      interpretationStatus: 'structural_only',
      canonTitle: '沈氏玄空学·论紫白、论一四同宫及阳宅诸则；说卦九星取象',
      modernSummaryZh: `山星${m}${mountain[0]}、向星${w}${water[0]}。山星生旺取${mountain[1]}，退气取${mountain[2]}；向星生旺取${water[1]}，退气取${water[2]}。用观察元运判当令、下一运与后两运生气、其余退气；山主丁、向主财分别取象。此为原则组合归纳，非81条逐字古诀。实际吉凶仍须核验山水形势。`,
    };
  }
export const FENGSHUI_PAIRS_ZH: Readonly<Record<string, RawCanonEntryZh>> = entries;

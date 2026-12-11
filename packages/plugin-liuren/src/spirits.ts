import { hiddenStem } from './adornments.js';
import { mod12 } from './math.js';
import { DAY_DE, DAY_LU, HORSE_BY_BRANCH, STEM_PALACES } from './registries/foundation.registry.js';
import { HUANGSHU, TIANDE, TIANMA, TIANXI, YUEDE_STEM } from './registries/spirits.registry.js';
import type { LiurenChart } from './types.js';

export function calculateSpirits(c: LiurenChart, monthBranch: number, yearBranch: number) {
  const m = mod12(monthBranch - 2);
  const dayHorse = HORSE_BY_BRANCH[c.dayBranch] as number;
  const tiande = TIANDE[m] as (typeof TIANDE)[number];
  const dingma = Array.from({ length: 12 }, (_, b) => b).find(
    (b) => hiddenStem(c, b) === 3,
  ) as number;
  return {
    tianma: TIANMA[m] as number,
    yima: dayHorse,
    dingma,
    monthHorse: HORSE_BY_BRANCH[monthBranch] as number,
    dayDe: DAY_DE[c.dayStem] as number,
    dayLu: DAY_LU[c.dayStem] as number,
    tiande,
    tiandePalace: tiande.kind === 'stem' ? STEM_PALACES[tiande.index] : tiande.index,
    yuedePalace: STEM_PALACES[YUEDE_STEM[m] as number],
    yuedeStem: YUEDE_STEM[m] as number,
    taisui: yearBranch,
    yuejian: monthBranch,
    huangshu: HUANGSHU[m] as number,
    tianxi: TIANXI[m] as number,
    jiesha: mod12(dayHorse + 3),
    wangshen: mod12(dayHorse + 9),
    sangmen: mod12(yearBranch + 2),
    diaoke: mod12(yearBranch - 2),
    bingfu: mod12(yearBranch - 1),
    suipo: mod12(yearBranch + 6),
  };
}

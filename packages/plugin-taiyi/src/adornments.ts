import { at, integer, mod } from './math.js';
import { TAIYI_DOORS, TAIYI_PALACE_RING } from './registries/foundation.registry.js';
import { taiyiPalaceRingIndex } from './chart.js';
import { arrangeRendaoFeifu } from './rendao-spirits.js';

/** Independent auxiliary epoch, Jinjing v5: CE 724 = 285011, not the main annual accumulator. */
export function buildTaiyiAuxiliaries(ceYear: number, rendaoHeavenCount?: number) {
  const basesAccumulation = integer(ceYear + 284287, 1, Number.MAX_SAFE_INTEGER);
  const godsAccumulation = integer(ceYear + 2637, 1, Number.MAX_SAFE_INTEGER);
  const base = (period: number) => ({
    branch: mod(10 + Math.floor((basesAccumulation - 1) / period), 12),
    yearInStation: mod(basesAccumulation - 1, period) + 1,
    formula: `((CE year + 284287 - 1) div ${period} + Xu) mod 12`,
    accumulation: basesAccumulation,
  });
  const palaces = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'jiang', 'mingtang', 'yutang'];
  const god = (start: number) => ({
    station: at(palaces, mod(start - 1 + Math.floor((godsAccumulation - 1) / 3), 12)),
    yearInStation: mod(godsAccumulation - 1, 3) + 1,
    formula: `((CE year + 2637 - 1) div 3 + ${start} - 1) mod 12`,
    accumulation: godsAccumulation,
  });
  return {
    school: 'jinjing_v5_auxiliary_epochs',
    junji: base(30),
    chenji: base(3),
    minji: base(1),
    sishen: god(1),
    tianyi: god(6),
    diyi: { ...god(9), status: 'v5_table_and_tongzong_v7_cross_reference' },
    zhifu: god(5),
    feifu:
      rendaoHeavenCount === undefined
        ? null
        : {
            ...arrangeRendaoFeifu(rendaoHeavenCount),
            counterBasis: 'separate_rendao_daily_heaven_count',
          },
    feifuStatus:
      rendaoHeavenCount === undefined ? 'daily_heaven_count_required' : 'rendao_697_daily_snapshot',
  };
}
/** Jinjing v1 annual duty-door rule; hourly entry-door absolute anchor is not substituted. */
export function buildTaiyiAnnualDoors(ceYear: number, taiyiPalace: number) {
  if (taiyiPalace === 5) return null;
  // CE 724 explicitly has Kai duty; CE 754 changes to Xiu in the source example.
  const dutyIndex = mod(7 + Math.floor((ceYear - 724) / 30), 8);
  const taiyiIndex = taiyiPalaceRingIndex(taiyiPalace) / 2;
  return {
    scope: 'annual_only',
    duty: at(TAIYI_DOORS, dutyIndex),
    formula: '(floor((CE year - 724) / 30) + Kai) mod 8',
    placements: TAIYI_PALACE_RING.map((palace, i) => ({
      palace,
      door: at(TAIYI_DOORS, mod(dutyIndex + i - taiyiIndex, 8)),
    })),
  };
}

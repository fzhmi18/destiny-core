import { DestinyValidationError } from 'destiny-core/types';
import { taiyiPalaceRingIndex, taiyiSlotPalace } from './chart.js';
import type { TaiyiLayout } from './chart.js';
import { integer, mod } from './math.js';
import type { TaiyiRuleProfile } from './profile.js';
import { COUNT_HARMONY, COUNT_COMPOUND, YANG_PALACES } from './registries/counts.registry.js';

export function taiyiGeneralPalace(total: number): number {
  integer(total, 1, 100);
  return total % 10 || total % 9 || 9;
}
export function classifyTaiyiCount(total: number, threshold: 11 | 16 = 16) {
  integer(total, 1, 100);
  const units = total % 10;
  return {
    length: total >= threshold ? 'long' : 'short',
    threshold,
    parity: total % 2 ? 'odd_yang' : 'even_yin',
    noHeaven: total < 10,
    noEarth: units > 0 && units < 5,
    noHuman: total === 1 || units === 0,
    singleYang: [1, 3, 7, 9].includes(total),
    singleYin: [2, 4, 6, 8].includes(total),
    solitaryYang: [10, 30].includes(total),
    solitaryYin: [20, 40].includes(total),
    harmonyGrade: harmonyGrade(total),
    compoundClass: compoundClass(total),
  };
}
function harmonyGrade(n: number): string | null {
  return COUNT_HARMONY.find((r) => (r.values as readonly number[]).includes(n))?.code ?? null;
}
function compoundClass(n: number): string | null {
  return COUNT_COMPOUND.find((r) => (r.values as readonly number[]).includes(n))?.code ?? null;
}
/** Count all eight numbered stations, excluding Taiyi; interstitial origin contributes one. */
export function computeTaiyiCount(
  start: number,
  palace: number,
  direction: 1 | -1 = 1,
  threshold: 11 | 16 = 16,
) {
  integer(start, 0, 15);
  if (direction !== 1 && direction !== -1)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Count direction must be 1 or -1.');
  const target = taiyiPalaceRingIndex(palace);
  const ledger: { ringIndex: number; contribution: number; runningTotal: number; rule: string }[] =
    [];
  let total = 0;
  for (let step = 0; step < 16; step++) {
    const index = mod(start + step * direction, 16);
    if (step > 0 && index === target) break;
    const contribution = taiyiSlotPalace(index) ?? (step === 0 ? 1 : 0);
    total += contribution;
    ledger.push({
      ringIndex: index,
      contribution,
      runningTotal: total,
      rule: step === 0 ? 'origin_number_or_interstitial_one' : 'numbered_station_only',
    });
    if (index === target) break;
  }
  const general = taiyiGeneralPalace(total);
  return {
    start,
    target,
    direction,
    total,
    ledger: ledger.filter((x) => x.contribution !== 0),
    general,
    deputy: (general * 3) % 10,
    modulusLedger: { totalMod10: total % 10, totalMod9: total % 9, deputyProduct: general * 3 },
    classification: classifyTaiyiCount(total, threshold),
    palaceHarmony: classifyTaiyiPalaceHarmony(start, palace, total),
  };
}
export function classifyTaiyiPalaceHarmony(startRing: number, palace: number, total: number) {
  integer(startRing, 0, 15);
  integer(palace, 1, 9);
  integer(total, 1, 100);
  const eyeYang = startRing % 2 === 0,
    odd = total % 2 === 1;
  return {
    sourceSection: 'jinjing.2.yinyang_harmony',
    eyePositionPolarity: eyeYang ? 'yang_numbered' : 'yin_interstitial',
    eyeCountRelation: eyeYang === odd ? (odd ? 'repeated_yang' : 'repeated_yin') : 'harmonious',
    taiyiPositionPolarity: YANG_PALACES.includes(palace) ? 'yang' : 'yin',
    taiyiCountRelation:
      YANG_PALACES.includes(palace) === odd
        ? odd
          ? 'repeated_yang'
          : 'repeated_yin'
        : 'harmonious',
  };
}
export function computeTaiyiThreeCounts(layout: TaiyiLayout, profile: TaiyiRuleProfile) {
  if (layout.taiyiPalace === 5)
    return {
      host: null,
      guest: null,
      fixed: null,
      status: 'central_variant_count_undefined',
    } as const;
  const direction = profile.countDirection === 'follow_dun' && layout.dun === 'yin' ? -1 : 1;
  const count = (start: number) =>
    computeTaiyiCount(start, layout.taiyiPalace, direction, profile.longCountThreshold);
  return {
    host: count(layout.wenchang),
    guest: count(layout.shiji),
    fixed: count(layout.dingmu),
    status: 'computed',
  } as const;
}
export type TaiyiThreeCounts = ReturnType<typeof computeTaiyiThreeCounts>;

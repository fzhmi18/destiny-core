import { DestinyValidationError } from 'destiny-core/types';
import type { RawCanonEntryEn } from '../index.js';
const SYMBOLS = [
  ['Tanlang', 'rank and learning', 'drifting and loss'],
  ['Jumen', 'land and accumulation', 'illness and stagnation'],
  ['Lucun', 'initiative and advancement', 'conflict and litigation'],
  ['Wenqu', 'study and reputation', 'romantic entanglement'],
  ['Lianzhen', 'central authority', 'disruption and misfortune'],
  ['Wuqu', 'authority and rank', 'isolation and injury'],
  ['Pojun', 'speech and trade', 'theft and dispute'],
  ['Zuofu', 'property and wealth', 'obstruction and youth harm'],
  ['Youbi', 'celebration and recognition', 'fire and eye harm'],
] as const;
const entries: Record<string, RawCanonEntryEn> = {};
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
      sourceWorkEn:
        'Shenshi Xuankong Xue: Purple-White, shared One-Four palace and dwelling principles',
      termEn: `Mountain ${m} ${mountain[0]}, water ${w} ${water[0]}`,
      summaryEn: `Timely mountain: ${mountain[1]}; retired mountain: ${mountain[2]}. Timely water: ${water[1]}; retired water: ${water[2]}. Use the observation period: current, next and second future periods are timely; others retired. Mountain and water retain household and wealth roles. This is a composition of principles, not 81 literal ancient aphorisms. Landform remains unobserved.`,
    };
  }
export const FENGSHUI_PAIRS_EN: Readonly<Record<string, RawCanonEntryEn>> = entries;

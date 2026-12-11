import { required } from '../../primitives/checked.js';
import { mod, requireInteger } from '../liuyao/engine.js';
import { FLYING_STAR_SYMBOLS, XUANKONG_PAIR_MATRIX } from './pairs.registry.js';

export function starTimeliness(star: number, period: number) {
  requireInteger(star, 1, 9);
  requireInteger(period, 1, 9);
  const delta = mod(star - period, 9);
  return delta === 0 ? 'current' : delta === 1 ? 'next' : delta === 2 ? 'future' : 'retired';
}
export function evaluateXuankongPair(
  mountain: number,
  water: number,
  period: number,
  applicable = true,
) {
  const mountainTimeliness = starTimeliness(mountain, period);
  const waterTimeliness = starTimeliness(water, period);
  const pair = required(XUANKONG_PAIR_MATRIX[(mountain - 1) * 9 + water - 1]);
  const m = required(FLYING_STAR_SYMBOLS[mountain - 1]);
  const w = required(FLYING_STAR_SYMBOLS[water - 1]);
  const mountainTimely = mountainTimeliness !== 'retired';
  const waterTimely = waterTimeliness !== 'retired';
  const polarity = pairPolarity(applicable, mountainTimely, waterTimely);
  return {
    ...pair,
    observationPeriod: period,
    mountainTimeliness,
    waterTimeliness,
    polarity,
    meaning: `mountain:${mountainTimely ? m.timely : m.retired};water:${waterTimely ? w.timely : w.retired}`,
    rating: applicable ? polarity : 'unresolved',
    judgmentScope: 'period_conditioned_symbolic;landform_required',
  };
}
function pairPolarity(applicable: boolean, m: boolean, w: boolean) {
  if (!applicable) return 'unresolved';
  if (m && w) return 'favorable';
  if (m || w) return 'mixed';
  return 'adverse';
}

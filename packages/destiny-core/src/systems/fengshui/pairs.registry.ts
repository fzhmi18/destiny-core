import type { Wuxing } from '../../primitives/index.js';
import { getWuxingInteraction } from '../../primitives/index.js';
import { required } from '../../primitives/checked.js';

/** Symbol tokens only; language rendering belongs to canon packages.
 * Shen's period/landform principles compose these ordered mountain/water
 * readings. They are not claimed to be 81 verbatim ancient aphorisms.
 */
export const FLYING_STAR_SYMBOLS: readonly {
  code: string;
  element: Wuxing;
  timely: string;
  retired: string;
}[] = [
  { code: 'tanlang', element: 'water', timely: 'rank_learning', retired: 'drifting_loss' },
  { code: 'jumen', element: 'earth', timely: 'land_accumulation', retired: 'illness_stagnation' },
  {
    code: 'lucun',
    element: 'wood',
    timely: 'initiative_advancement',
    retired: 'conflict_litigation',
  },
  { code: 'wenqu', element: 'wood', timely: 'study_reputation', retired: 'romance_entanglement' },
  {
    code: 'lianzhen',
    element: 'earth',
    timely: 'central_authority',
    retired: 'disruption_misfortune',
  },
  { code: 'wuqu', element: 'metal', timely: 'authority_rank', retired: 'isolation_injury' },
  { code: 'pojun', element: 'metal', timely: 'speech_trade', retired: 'theft_dispute' },
  { code: 'zuofu', element: 'earth', timely: 'property_wealth', retired: 'obstruction_youth_harm' },
  { code: 'youbi', element: 'fire', timely: 'celebration_recognition', retired: 'fire_eye_harm' },
];
export const XUANKONG_PAIR_MATRIX = Array.from({ length: 81 }, (_, i) => {
  const mountain = Math.floor(i / 9) + 1,
    water = (i % 9) + 1;
  const m = required(FLYING_STAR_SYMBOLS[mountain - 1]);
  const w = required(FLYING_STAR_SYMBOLS[water - 1]);
  return {
    key: `${mountain}_${water}`,
    mountain,
    water,
    name: `${m.code}_mountain_${w.code}_water`,
    relationship: getWuxingInteraction(m.element, w.element),
    same: mountain === water,
    sumTen: mountain + water === 10,
    timelyMeaning: `mountain:${m.timely};water:${w.timely}`,
    retiredMeaning: `mountain:${m.retired};water:${w.retired}`,
    clauseKey: `fengshui:pair.${mountain}_${water}` as const,
    classicalStatus: 'period_conditioned_synthesis',
    sourceSection: 'shenshi.period_landform;shuogua.star_images',
  };
});

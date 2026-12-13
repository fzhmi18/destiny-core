import type { ObservabilityLimitation } from '../../types/index.js';
import { DestinyValidationError } from '../../types/errors.js';
import { required } from '../../primitives/checked.js';
import { describeHexagram, nuclearHexagramMask, getTrigramByMask } from '../../primitives/index.js';
import { getWuxingInteraction } from '../../primitives/index.js';
import {
  castHexagram,
  requireInteger,
  seasonalStrength,
  type HexagramCast,
} from '../liuyao/engine.js';
export type MeihuaCast =
  | Exclude<
      HexagramCast,
      | {
          method: 'coins';
        }
      | {
          method: 'rng';
        }
    >
  | {
      readonly method: 'direction';
      readonly upperPalace: number;
      readonly lowerPalace: number;
      readonly moving: number;
    };
const PALACE_MASK: Record<number, number> = { 1: 2, 2: 0, 3: 1, 4: 6, 6: 7, 7: 3, 8: 4, 9: 5 };
export const TRIGRAM_IMAGE_TAGS: Readonly<Record<string, readonly string[]>> = {
  qian: ['sky', 'father', 'head', 'metal', 'northwest'],
  kun: ['earth', 'mother', 'abdomen', 'fields', 'southwest'],
  zhen: ['thunder', 'eldest_son', 'feet', 'movement', 'east'],
  xun: ['wind', 'eldest_daughter', 'thighs', 'penetration', 'southeast'],
  kan: ['water', 'middle_son', 'ears', 'danger', 'north'],
  li: ['fire', 'middle_daughter', 'eyes', 'brightness', 'south'],
  gen: ['mountain', 'youngest_son', 'hands', 'stillness', 'northeast'],
  dui: ['lake', 'youngest_daughter', 'mouth', 'expression', 'west'],
};
export function evaluateMeihua(input: { readonly cast: MeihuaCast; readonly monthBranch: number }) {
  requireInteger(input.monthBranch, 0, 11);
  let cast: ReturnType<typeof castHexagram>;
  if (input.cast.method === 'direction') {
    const { upperPalace, lowerPalace, moving } = input.cast;
    if (!(upperPalace in PALACE_MASK) || !(lowerPalace in PALACE_MASK))
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Direction must be a noncentral Luoshu palace.',
      );
    cast = castHexagram({
      method: 'numbers',
      upper: getTrigramByMask(required(PALACE_MASK[upperPalace])).earlyHeavenNumber,
      lower: getTrigramByMask(required(PALACE_MASK[lowerPalace])).earlyHeavenNumber,
      moving,
    });
  } else cast = castHexagram(input.cast);
  const original = describeHexagram(cast.mask6),
    mutual = describeHexagram(nuclearHexagramMask(cast.mask6)),
    changed = describeHexagram(cast.changedMask);
  const bodyPosition = required(cast.movingLines[0]) <= 3 ? 'upper' : 'lower';
  const body = bodyPosition === 'upper' ? original.upperTrigram : original.lowerTrigram;
  const use = bodyPosition === 'upper' ? original.lowerTrigram : original.upperTrigram;
  const stages = (
    [
      ['initial', original],
      ['middle', mutual],
      ['final', changed],
    ] as const
  ).map(([stage, h]) => {
    const useTrigram = bodyPosition === 'upper' ? h.lowerTrigram : h.upperTrigram;
    return {
      stage,
      useTrigram,
      bodyElement: body.wuxing,
      relationship: getWuxingInteraction(useTrigram.wuxing, body.wuxing),
      bodyStrength: seasonalStrength(body.wuxing, input.monthBranch),
      useStrength: seasonalStrength(useTrigram.wuxing, input.monthBranch),
      imageClauseKeys: [
        `meihua:image.${h.lowerTrigram.code}`,
        `meihua:image.${h.upperTrigram.code}`,
      ],
      imageTags: [
        required(TRIGRAM_IMAGE_TAGS[h.lowerTrigram.code]),
        required(TRIGRAM_IMAGE_TAGS[h.upperTrigram.code]),
      ],
      confidence: 'heuristic' as const,
    };
  });
  return {
    cast,
    original,
    mutual,
    changed,
    bodyPosition,
    body,
    use,
    stages,
    observabilityLimitations: meihuaLimitations,
    ruleProfile: 'fixed_original_body_v1',
  };
}

const meihuaLimitations: readonly ObservabilityLimitation[] = [
  {
    code: 'UNOBSERVABLE_MEIHUA_OMEN',
    systemId: 'meihua',
    affectedNodeIds: ['meihua:chart'],
    severity: 'warning',
    clauseKey: 'meihua:external_omen',
  },
];

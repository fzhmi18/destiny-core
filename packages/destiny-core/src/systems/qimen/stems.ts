import { getStemMeta, getWuxingInteraction } from '../../primitives/index.js';
import { required } from '../../primitives/checked.js';
import { mod, requireInteger } from '../liuyao/engine.js';
import { QIMEN_EFFECTIVE_STEMS } from './stems.registry.js';

export const QIMEN_STEM_MATRIX = Array.from({ length: 100 }, (_, i) => {
  const heaven = Math.floor(i / 10),
    earth = i % 10;
  const alias = heaven === 0 || earth === 0;
  const rule = alias
    ? {
        name: 'jia_xun_instrument_alias',
        polarity: 'conditional' as const,
        meaning: 'resolve_jia_by_xun_before_effective_pair_lookup',
      }
    : required(QIMEN_EFFECTIVE_STEMS[(heaven - 1) * 9 + earth - 1]);
  return {
    key: `${heaven}_${earth}`,
    heaven,
    earth,
    ...rule,
    relationship: getWuxingInteraction(getStemMeta(heaven).wuxing, getStemMeta(earth).wuxing),
    sameStem: heaven === earth,
    stemCombine: mod(heaven - earth, 10) === 5,
    clauseKey: `qimen:stem.${heaven}_${earth}` as const,
    classicalStatus: alias ? 'runtime_xun_alias' : 'source_transcribed',
    sourceSection: alias ? 'tongzong.1.six_instruments' : 'zhigui.5.shigan_keying',
  };
});
export function resolveQimenStemPair(heaven: number, earth: number, xunInstrument: number) {
  requireInteger(heaven, 0, 9);
  requireInteger(earth, 0, 9);
  requireInteger(xunInstrument, 4, 9);
  const effectiveHeaven = heaven === 0 ? xunInstrument : heaven;
  const effectiveEarth = earth === 0 ? xunInstrument : earth;
  return {
    ...required(QIMEN_STEM_MATRIX[effectiveHeaven * 10 + effectiveEarth]),
    requestedHeaven: heaven,
    requestedEarth: earth,
    xunInstrument,
    aliasClauseKey: `qimen:stem.${heaven}_${earth}` as const,
  };
}

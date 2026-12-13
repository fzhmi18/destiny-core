import type { CanonicalTimeContext } from '../../kernel/canonical-time.js';
import { createDrawRng } from '../../kernel/replay-rng.js';
import { required } from '../../primitives/checked.js';
import { DestinyValidationError } from '../../types/errors.js';
import { classicalMetadata, requireClassicalTime } from '../classical-context.js';
import { KONGMING_SYMBOLS } from './symbols.registry.js';

export interface KongmingInput {
  readonly time: CanonicalTimeContext;
  /** Exactly five bits in top-to-bottom order; 1 is the inscribed face. */
  readonly manualBits?: readonly (0 | 1)[];
  readonly seed?: string;
  readonly samples?: readonly number[];
}
function cast(input: KongmingInput) {
  if (input.manualBits !== undefined) {
    if (input.samples !== undefined) {
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Manual bits and samples are exclusive.',
      );
    }
    if (input.manualBits.length !== 5 || input.manualBits.some((bit) => bit !== 0 && bit !== 1)) {
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Exactly five 0/1 bits are required.',
      );
    }
    return { bits: [...input.manualBits], samplingRecords: [] };
  }
  if (input.samples !== undefined && input.samples.length !== 5) {
    throw new DestinyValidationError('ERR_SAMPLE_COUNT', 'Kongming consumes exactly five samples.');
  }
  const rng = createDrawRng(input);
  const bits = Array.from({ length: 5 }, () => rng.nextInt(0, 1));
  return { bits, samplingRecords: rng.records };
}
export function evaluateKongming(input: KongmingInput) {
  requireClassicalTime(input.time);
  const result = cast(input);
  const pattern = result.bits.join('');
  const index = KONGMING_SYMBOLS.findIndex(([bits]) => bits === pattern);
  const [, name, grade] = required(KONGMING_SYMBOLS[index]);
  const guaNumber = index + 1;
  const clauseKey = `kongming:gua.${guaNumber}` as const;
  const symbols = result.bits.map((bit) => (bit === 1 ? ('yang' as const) : ('yin' as const)));
  return {
    ...classicalMetadata(input.time, clauseKey, 'kongming.ncl003877387.v1'),
    ...result,
    symbols,
    guaSymbol: result.bits.map((bit) => (bit === 1 ? '○' : '●')).join(''),
    pattern,
    guaNumber,
    name,
    grade,
    clauseKey,
    nameClauseKey: clauseKey,
    gradeClauseKey: `kongming:grade.${grade}` as const,
    asOfUtcMs: input.time.utcEpochMs,
  };
}

import type { CanonicalTimeContext } from '../../kernel/canonical-time.js';
import { DestinyValidationError } from '../../types/errors.js';
import { classicalMetadata, mod, requireClassicalTime } from '../classical-context.js';

/** No normalization or simplified/traditional substitution is performed implicitly. */
export interface KangxiStrokeAdapter {
  readonly id: string;
  readonly version: string;
  readonly source: {
    readonly url: string;
    readonly edition: string;
    readonly license: string;
    readonly collationNote: string;
  };
  lookup(character: string): number | undefined;
}

export interface ZhugeInput {
  readonly time: CanonicalTimeContext;
  readonly characters: string;
  readonly adapter: KangxiStrokeAdapter;
}

function validateAdapter(adapter: KangxiStrokeAdapter): void {
  const fields = [adapter.id, adapter.version, ...Object.values(adapter.source)];
  if (fields.length !== 6 || fields.some((value) => typeof value !== 'string' || !value.trim())) {
    throw new DestinyValidationError(
      'ERR_INVALID_PROVENANCE',
      'Complete dictionary provenance is required.',
    );
  }
  if (!/^https?:\/\//u.test(adapter.source.url)) {
    throw new DestinyValidationError(
      'ERR_INVALID_PROVENANCE',
      'Dictionary source must be an HTTP locator.',
    );
  }
}

function characterStrokes(character: string, adapter: KangxiStrokeAdapter): number {
  if (!/^\p{Unified_Ideograph}$/u.test(character)) {
    throw new DestinyValidationError('ERR_ZHUGE_NON_HAN', 'Each input must be one Han ideograph.');
  }
  const strokes = adapter.lookup(character);
  if (strokes === undefined) {
    throw new DestinyValidationError(
      'ERR_KANGXI_MISSING_CHARACTER',
      `Dictionary has no entry for ${character}.`,
    );
  }
  if (!Number.isSafeInteger(strokes) || strokes < 1) {
    throw new DestinyValidationError(
      'ERR_KANGXI_INVALID_STROKES',
      'Stroke counts must be positive safe integers.',
    );
  }
  return strokes;
}

/** Units digits form the intermediate number; zero maps to lot 384. */
export function evaluateZhuge(input: ZhugeInput) {
  requireClassicalTime(input.time);
  const characters = Array.from(input.characters);
  if (characters.length !== 3) {
    throw new DestinyValidationError(
      'ERR_ZHUGE_CHARACTER_COUNT',
      'Exactly three Han ideographs are required.',
    );
  }
  validateAdapter(input.adapter);
  const entries = characters.map((character) => ({
    character,
    strokes: characterStrokes(character, input.adapter),
  }));
  const digits = entries.map(({ strokes }) => strokes % 10);
  const intermediateNumber = digits.reduce((value, digit) => value * 10 + digit, 0);
  const lotNumber = mod(intermediateNumber - 1, 384) + 1;
  const clauseKey = `zhuge:lot.${lotNumber}` as const;
  return {
    ...classicalMetadata(input.time, clauseKey, 'zhuge.units_digits.mod384.v1'),
    entries,
    digits,
    intermediateNumber,
    lotNumber,
    clauseKey,
    dictionary: {
      id: input.adapter.id,
      version: input.adapter.version,
      source: { ...input.adapter.source },
    },
    editionTextStatus: 'external_edition_adapter_required' as const,
    observabilityLimitations: [
      ...classicalMetadata(input.time, clauseKey, 'zhuge.units_digits.mod384.v1')
        .observabilityLimitations,
      { code: 'EXTERNAL_EDITION_ADAPTER_REQUIRED', severity: 'info' as const, clauseKey },
    ],
    samplingRecords: [],
  };
}

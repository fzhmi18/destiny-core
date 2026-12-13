import type { CanonicalTimeContext } from '../../kernel/canonical-time.js';
export { loadTempleLotEditionText } from './text-adapter.js';
import { createDrawRng } from '../../kernel/replay-rng.js';
import { DestinyValidationError } from '../../types/errors.js';
import type { ClauseKey } from '../../types/index.js';
import { classicalMetadata, requireClassicalTime } from '../classical-context.js';

export interface TempleLotEdition {
  readonly id: string;
  readonly version: string;
  readonly sourceUrl: string;
  readonly license: string;
  readonly collationNote: string;
}
export interface TempleLotText {
  readonly title: string;
  readonly poem: string;
  readonly interpretations: Readonly<Record<string, string>>;
}
/** Business-owned text is loaded separately from the deterministic engine. */
export interface TempleLotTextAdapter {
  readonly edition: TempleLotEdition;
  lookup(templeId: string, lotNumber: number): Promise<TempleLotText | undefined>;
}
export interface TempleLotConfig {
  readonly id: string;
  readonly minLot: number;
  readonly maxLot: number;
  readonly ruleVersion: string;
}
export const SANSHAN_GUOWANG: TempleLotConfig = Object.freeze({
  id: 'ssgw',
  minLot: 1,
  maxLot: 92,
  ruleVersion: 'temple_lots.ssgw.range92.v1',
});
export interface TempleLotsInput {
  readonly time: CanonicalTimeContext;
  readonly templeId: string;
  readonly manualLot?: number;
  readonly seed?: string;
  readonly samples?: readonly number[];
}

function validateConfig(config: TempleLotConfig): void {
  if (!/^[a-z][a-z0-9_]*$/u.test(config.id) || !config.ruleVersion.trim()) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Invalid temple identity or rule version.',
    );
  }
  if (!Number.isSafeInteger(config.minLot) || !Number.isSafeInteger(config.maxLot)) {
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Lot bounds must be safe integers.');
  }
  if (config.minLot < 1 || config.maxLot < config.minLot) {
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Invalid inclusive temple lot range.');
  }
}
function cast(input: TempleLotsInput, config: TempleLotConfig) {
  if (input.manualLot !== undefined) {
    if (input.samples !== undefined) {
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Manual lots and samples are exclusive.',
      );
    }
    const lot = input.manualLot;
    if (!Number.isSafeInteger(lot) || lot < config.minLot || lot > config.maxLot) {
      throw new DestinyValidationError(
        'ERR_OUT_OF_RANGE',
        'Lot is outside this temple edition range.',
      );
    }
    return { lotNumber: lot, samplingRecords: [] };
  }
  if (input.samples !== undefined && input.samples.length !== 1) {
    throw new DestinyValidationError(
      'ERR_SAMPLE_COUNT',
      'A temple lot consumes exactly one sample.',
    );
  }
  const rng = createDrawRng(input);
  return { lotNumber: rng.nextInt(config.minLot, config.maxLot), samplingRecords: rng.records };
}

/** Each registry is isolated; registrations never mutate a process-global catalogue. */
export function createTempleLotsEngine(configs: readonly TempleLotConfig[] = [SANSHAN_GUOWANG]) {
  const registry = new Map<string, TempleLotConfig>();
  function register(config: TempleLotConfig): void {
    validateConfig(config);
    if (registry.has(config.id)) {
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Temple identity is already registered.',
      );
    }
    registry.set(config.id, Object.freeze({ ...config }));
  }
  configs.forEach(register);
  function evaluate(input: TempleLotsInput) {
    requireClassicalTime(input.time);
    const config = registry.get(input.templeId);
    if (!config)
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown temple identity.');
    const result = cast(input, config);
    const clauseKey: ClauseKey = `temple_lots:${config.id}.lot_${String(result.lotNumber).padStart(2, '0')}`;
    const metadata = classicalMetadata(input.time, clauseKey, config.ruleVersion);
    return {
      ...metadata,
      ...result,
      templeId: config.id,
      range: [config.minLot, config.maxLot],
      clauseKey,
      asOfUtcMs: input.time.utcEpochMs,
      editionTextStatus: 'external_edition_adapter_required' as const,
      observabilityLimitations: [
        ...metadata.observabilityLimitations,
        {
          code: 'EXTERNAL_EDITION_ADAPTER_REQUIRED',
          severity: 'info' as const,
          clauseKey,
        },
      ],
    };
  }
  return { register, evaluate, configurations: () => Array.from(registry.values()) };
}
export function evaluateTempleLots(input: TempleLotsInput) {
  return createTempleLotsEngine().evaluate(input);
}

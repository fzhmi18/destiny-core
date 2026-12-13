import { DestinyValidationError } from '../types/errors.js';
import { createSeededRng } from './seeded-rng.js';

export interface SamplingRecord {
  readonly index: number;
  readonly value: number;
}
/** One record is one actual nextFloat consumption; snapshots never expose mutable state. */
export interface SamplingRng {
  readonly records: readonly SamplingRecord[];
  nextFloat(): number;
  nextInt(minInclusive: number, maxInclusive: number): number;
}

export class ReplaySampleError extends DestinyValidationError {
  public constructor(
    code: 'ERR_INVALID_SAMPLE' | 'ERR_SAMPLES_EXHAUSTED',
    public readonly sampleIndex: number,
    public readonly sampleValue?: number,
  ) {
    super(code, `${code} at sample index ${sampleIndex}.`);
    this.name = 'ReplaySampleError';
  }
}

export function createSamplingRecorder(source: { nextFloat(): number }): SamplingRng {
  const records: SamplingRecord[] = [];
  return {
    get records() {
      return records.map((record) => ({ ...record }));
    },
    nextFloat() {
      const value = source.nextFloat();
      validateSample(value, records.length);
      records.push({ index: records.length, value });
      return value;
    },
    nextInt(minInclusive, maxInclusive) {
      if (
        !Number.isSafeInteger(minInclusive) ||
        !Number.isSafeInteger(maxInclusive) ||
        maxInclusive < minInclusive ||
        !Number.isSafeInteger(maxInclusive - minInclusive + 1)
      ) {
        throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Invalid sampling integer bounds.');
      }
      return minInclusive + Math.floor(this.nextFloat() * (maxInclusive - minInclusive + 1));
    },
  };
}

function validateSample(value: number, index: number): void {
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new ReplaySampleError('ERR_INVALID_SAMPLE', index, value);
  }
}

export function createReplayRng(samples: readonly number[]): SamplingRng {
  const copy = Array.from(samples);
  copy.forEach(validateSample);
  let cursor = 0;
  return createSamplingRecorder({
    nextFloat() {
      if (cursor >= copy.length) throw new ReplaySampleError('ERR_SAMPLES_EXHAUSTED', cursor);
      return copy[cursor++] as number;
    },
  });
}

/** Replay overrides seed: consumers can preserve a UI seed alongside recorded samples. */
export function createDrawRng(input: {
  readonly seed?: string;
  readonly samples?: readonly number[];
}): SamplingRng {
  if (input.samples !== undefined) return createReplayRng(input.samples);
  if (typeof input.seed !== 'string' || input.seed.length < 1 || input.seed.length > 100) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'A seed of 1..100 characters is required.',
    );
  }
  return createSamplingRecorder(createSeededRng(input.seed));
}

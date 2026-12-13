import { DestinyValidationError } from '../types/errors.js';
import { sha256Bytes, sha256Hex } from './hash-sha256.js';

/**
 * Isomorphic deterministic pseudo-random number generator (SFC32 seeded via SHA-256).
 * Required for Tarot/Lenormand shuffling, coin-toss simulation, and Monte Carlo checks.
 */
export interface SeededRng {
  readonly seedFingerprint: string;
  nextUint32(): number;
  nextFloat(): number;
  nextInt(minInclusive: number, maxInclusive: number): number;
  shuffle<T>(items: readonly T[]): T[];
  fork(namespace: string): SeededRng;
}

const TWO_POW_32 = 4294967296;
const TWO_POW_53 = 9007199254740992;

export function createSeededRng(seed: string): SeededRng {
  const digest = sha256Bytes(`destiny-core:rng:v1:${seed}`);
  const view = new DataView(digest.buffer);

  let a = view.getUint32(0, false);
  let b = view.getUint32(4, false);
  let c = view.getUint32(8, false);
  let d = (view.getUint32(12, false) | 1) >>> 0;

  function step(): number {
    const t = (((a + b) >>> 0) + d) >>> 0;
    d = (d + 1) >>> 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) >>> 0;
    c = ((c << 21) | (c >>> 11)) >>> 0;
    c = (c + t) >>> 0;
    return t;
  }

  // Warm up 16 rounds to diffuse initial seed state thoroughly
  for (let i = 0; i < 16; i += 1) {
    step();
  }

  const seedFingerprint = sha256Hex(`destiny-core:rng:fp:${seed}`).slice(0, 16);

  return {
    seedFingerprint,

    nextUint32(): number {
      return step();
    },

    nextFloat(): number {
      const u1 = step() >>> 5;
      const u2 = step() >>> 6;
      return (u1 * 67108864 + u2) / TWO_POW_53;
    },

    nextInt(minInclusive: number, maxInclusive: number): number {
      if (!Number.isInteger(minInclusive) || !Number.isInteger(maxInclusive)) {
        throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'nextInt bounds must be integers.');
      }
      if (maxInclusive < minInclusive) {
        throw new DestinyValidationError(
          'ERR_INVALID_ARGUMENT',
          `maxInclusive (${maxInclusive}) < minInclusive (${minInclusive}).`,
        );
      }
      const span = maxInclusive - minInclusive + 1;
      if (span === 1) {
        return minInclusive;
      }
      if (span > TWO_POW_32) {
        throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Span exceeds 32-bit unsigned range.');
      }
      // Rejection sampling eliminates modulo bias
      const limit = TWO_POW_32 - (TWO_POW_32 % span);
      let sample = step();
      while (sample >= limit) {
        sample = step();
      }
      return minInclusive + (sample % span);
    },

    shuffle<T>(items: readonly T[]): T[] {
      const copy = Array.from(items);
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = this.nextInt(0, i);
        const tmp = copy[i] as T;
        copy[i] = copy[j] as T;
        copy[j] = tmp;
      }
      return copy;
    },

    fork(namespace: string): SeededRng {
      const drawTag = step().toString(16).padStart(8, '0');
      return createSeededRng(`${seed}::${namespace}::${drawTag}`);
    },
  };
}

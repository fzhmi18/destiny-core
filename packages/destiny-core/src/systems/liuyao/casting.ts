import { DestinyValidationError } from '../../types/errors.js';
import type { SeededRng } from '../../kernel/index.js';
import { getTrigramByEarlyHeavenNumber } from '../../primitives/index.js';
export type HexagramCast =
  | {
      readonly method: 'coins';
      readonly lines: readonly number[];
    }
  | {
      readonly method: 'rng';
    }
  | {
      readonly method: 'numbers';
      readonly upper: number;
      readonly lower: number;
      readonly moving: number;
    }
  | {
      readonly method: 'time';
      readonly yearBranch: number;
      readonly lunarMonth: number;
      readonly lunarDay: number;
      readonly hourBranch: number;
    };
export const mod = (n: number, size: number): number => ((n % size) + size) % size;
export function requireInteger(n: number, min: number, max: number): number {
  if (!Number.isSafeInteger(n) || n < min || n > max)
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', `Expected integer in [${min}, ${max}].`);
  return n;
}
export function castHexagram(input: HexagramCast, rng?: SeededRng) {
  let values: readonly number[];
  if (input.method === 'coins') values = input.lines;
  else if (input.method === 'rng') {
    if (!rng) throw new TypeError('SeededRng required.');
    values = Array.from(
      { length: 6 },
      () => 6 + rng.nextInt(0, 1) + rng.nextInt(0, 1) + rng.nextInt(0, 1),
    );
  } else {
    let upper: number, lower: number, moving: number;
    if (input.method === 'time') {
      requireInteger(input.yearBranch, 0, 11);
      requireInteger(input.lunarMonth, 1, 12);
      requireInteger(input.lunarDay, 1, 30);
      requireInteger(input.hourBranch, 0, 11);
      upper = input.yearBranch + 1 + input.lunarMonth + input.lunarDay;
      lower = upper + input.hourBranch + 1;
      moving = lower;
    } else ({ upper, lower, moving } = input);
    [upper, lower, moving].forEach((n) => requireInteger(n, 1, Number.MAX_SAFE_INTEGER));
    const mask =
      getTrigramByEarlyHeavenNumber(lower).mask3 |
      (getTrigramByEarlyHeavenNumber(upper).mask3 << 3);
    const line = mod(moving - 1, 6);
    values = Array.from({ length: 6 }, (_, i) =>
      (mask >> i) & 1 ? (i === line ? 9 : 7) : i === line ? 6 : 8,
    );
  }
  if (values.length !== 6)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Six bottom-to-top line values required.',
    );
  values.forEach((n) => requireInteger(n, 6, 9));
  const mask6 = values.reduce((m, v, i) => m | ((v % 2) << i), 0);
  const movingLines = values.flatMap((v, i) => (v === 6 || v === 9 ? [i + 1] : []));
  const changedMask = values.reduce((m, v, i) => (v === 6 || v === 9 ? m ^ (1 << i) : m), mask6);
  return { values: [...values], mask6, changedMask, movingLines };
}

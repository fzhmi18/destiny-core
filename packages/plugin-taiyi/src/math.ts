import { DestinyValidationError } from 'destiny-core/types';
export function mod(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}
export function at<T>(values: readonly T[], index: number): T {
  const value = values[index];
  if (value === undefined)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', `Invalid table index ${index}.`);
  return value;
}
export function integer(value: number, min: number, max: number): number {
  if (!Number.isSafeInteger(value) || value < min || value > max)
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', `Expected integer in [${min}, ${max}].`);
  return value;
}

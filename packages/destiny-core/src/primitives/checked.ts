import { DestinyValidationError } from '../types/errors.js';
/** Table lookups must fail closed if an invariant or registry entry is missing. */
export function required<T>(value: T | null | undefined): T {
  if (value === undefined || value === null)
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      'Required rule-table entry is missing.',
    );
  return value;
}

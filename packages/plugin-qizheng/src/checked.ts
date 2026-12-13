import { DestinyValidationError } from 'destiny-core/types';
export function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Required Qizheng value is unavailable.',
    );
  return value;
}

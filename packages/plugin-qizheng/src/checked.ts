export function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined)
    throw new RangeError('Required Qizheng value is unavailable.');
  return value;
}

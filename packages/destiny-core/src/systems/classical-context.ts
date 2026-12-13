import { guardNoSecondarySolarCorrection } from '../kernel/canonical-time.js';
import type { CanonicalTimeContext } from '../kernel/canonical-time.js';
import { DestinyValidationError } from '../types/errors.js';
import type { ClauseKey } from '../types/index.js';

export function requireClassicalTime(time: CanonicalTimeContext, hourRequired = false): void {
  guardNoSecondarySolarCorrection(time);
  if (hourRequired && !time.hourKnown) {
    throw new DestinyValidationError('ERR_UNKNOWN_HOUR', 'This mode requires a known hour.');
  }
}
export function requireSupportedYear(year: number): void {
  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Supported years are 1900..2100.');
  }
}
export function positiveInteger(value: number): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Expected a positive safe integer.');
  }
}
export function mod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}
export function classicalMetadata(
  time: CanonicalTimeContext,
  clauseKey: ClauseKey,
  ruleVersion: string,
) {
  return {
    ruleVersion,
    clauseKeys: [clauseKey],
    boundaryAlerts: time.boundaryAlerts,
    timePolicy: time.policy,
    ianaTimeZone: time.ianaTimeZone,
    observabilityLimitations: [
      {
        code: 'SYMBOLIC_RULES_NOT_EMPIRICAL',
        severity: 'info' as const,
        clauseKey,
      },
    ],
  };
}

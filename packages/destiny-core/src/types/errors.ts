/** Stable v1 validation codes. Messages are diagnostic and may change. */
export const DESTINY_ERROR_CODES = {
  ERR_INVALID_ARGUMENT: 'ERR_INVALID_ARGUMENT',
  ERR_INVALID_CALENDAR_DATE: 'ERR_INVALID_CALENDAR_DATE',
  ERR_INVALID_COORDINATE: 'ERR_INVALID_COORDINATE',
  ERR_UNKNOWN_HOUR: 'ERR_UNKNOWN_HOUR',
  ERR_QUESTION_DOMAIN_REQUIRED: 'ERR_QUESTION_DOMAIN_REQUIRED',
  ERR_OVERLAY_CONFLICT: 'ERR_OVERLAY_CONFLICT',
  ERR_INVALID_OVERLAY: 'ERR_INVALID_OVERLAY',
  ERR_OUT_OF_RANGE: 'ERR_OUT_OF_RANGE',
  ERR_INVALID_PROFILE: 'ERR_INVALID_PROFILE',
  ERR_INVALID_PROVENANCE: 'ERR_INVALID_PROVENANCE',
  ERR_MISSING_EVIDENCE: 'ERR_MISSING_EVIDENCE',
  ERR_DOUBLE_TRUE_SOLAR_CORRECTION: 'ERR_DOUBLE_TRUE_SOLAR_CORRECTION',
} as const;
export type DestinyErrorCode = keyof typeof DESTINY_ERROR_CODES;

export class DestinyValidationError extends RangeError {
  public constructor(
    public readonly code: DestinyErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'DestinyValidationError';
  }
}

import { DestinyValidationError } from '../types/errors.js';
import { LunarDay } from 'tyme4ts';
import type { LunarInputParts } from './canonical-time.types.js';
import type { CivilDateTimeParts } from './dst-china.js';

export class InvalidCalendarDateError extends DestinyValidationError {
  public constructor(message = 'Invalid calendar date or clock fields.') {
    super('ERR_INVALID_CALENDAR_DATE', message);
    this.name = 'InvalidCalendarDateError';
  }
}

export class InvalidCoordinateError extends DestinyValidationError {
  public constructor(message: string) {
    super('ERR_INVALID_COORDINATE', message);
    this.name = 'InvalidCoordinateError';
  }
}

function inIntegerRange(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

function assertClock(hour: number, minute: number, second: number): void {
  if (
    !inIntegerRange(hour, 0, 23) ||
    !inIntegerRange(minute, 0, 59) ||
    !inIntegerRange(second, 0, 59)
  ) {
    throw new InvalidCalendarDateError();
  }
}

/** Date.UTC treats years 0..99 specially; setUTCFullYear preserves the supplied year. */
export function civilPartsToUtcMs(parts: CivilDateTimeParts): number {
  const date = new Date(0);
  date.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  date.setUTCHours(parts.hour, parts.minute, parts.second, 0);
  return date.getTime();
}

export function assertValidCivilParts(parts: CivilDateTimeParts): void {
  assertClock(parts.hour, parts.minute, parts.second);
  if (![parts.year, parts.month, parts.day].every(Number.isInteger)) {
    throw new InvalidCalendarDateError();
  }
  const date = new Date(civilPartsToUtcMs(parts));
  if (
    date.getUTCFullYear() !== parts.year ||
    date.getUTCMonth() + 1 !== parts.month ||
    date.getUTCDate() !== parts.day
  ) {
    throw new InvalidCalendarDateError();
  }
}

/** Validate the actual lunar month, leap-month flag and day before conversion. */
export function resolveValidatedLunarDay(lunar: LunarInputParts): LunarDay {
  assertClock(lunar.hour ?? 12, lunar.minute ?? 0, lunar.second ?? 0);
  if (
    !Number.isInteger(lunar.year) ||
    !inIntegerRange(lunar.month, 1, 12) ||
    !inIntegerRange(lunar.day, 1, 30)
  ) {
    throw new InvalidCalendarDateError();
  }
  const signedMonth = lunar.isLeapMonth ? -lunar.month : lunar.month;
  try {
    const day = LunarDay.fromYmd(lunar.year, signedMonth, lunar.day);
    const actual = day.getSolarDay().getLunarDay();
    if (!matchesLunarDate(actual, lunar)) {
      throw new InvalidCalendarDateError();
    }
    return day;
  } catch {
    throw new InvalidCalendarDateError('Invalid lunar calendar date.');
  }
}

function matchesLunarDate(actual: LunarDay, expected: LunarInputParts): boolean {
  const month = actual.getLunarMonth();
  return (
    month.getYear() === expected.year &&
    month.getMonth() === expected.month &&
    month.isLeap() === Boolean(expected.isLeapMonth) &&
    actual.getDay() === expected.day
  );
}

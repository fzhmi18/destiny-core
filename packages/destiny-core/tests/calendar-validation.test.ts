import { describe, expect, it } from 'vitest';
import {
  parseLocalIsoParts,
  InvalidCalendarDateError,
  InvalidCoordinateError,
  resolveCivilTimeToUtc,
  resolveCanonicalTimeContext,
} from 'destiny-core/kernel';

const observer = { latitudeDeg: 31, longitudeDeg: 121, ianaTimeZone: 'Asia/Shanghai' };

describe('strict calendar input contracts', () => {
  it('exports structured RangeError subclasses', () => {
    expect(new InvalidCalendarDateError()).toBeInstanceOf(RangeError);
    expect(new InvalidCoordinateError('invalid observer')).toMatchObject({
      name: 'InvalidCoordinateError',
      code: 'ERR_INVALID_COORDINATE',
    });
  });
  it.each([
    'invalid',
    '2024-01-00T12:00',
    '2024-13-01T12:00',
    '2024-01-01T24:00',
    '2024-01-01T12:60',
    '2024-01-01T12:00:60',
  ])('rejects malformed or out-of-range ISO %s', (localIso) => {
    expect(() => parseLocalIsoParts(localIso)).toThrowError(InvalidCalendarDateError);
  });
  it('rejects fractional and non-finite civil fields', () => {
    const parts = { year: 2024, month: 1, day: 1, hour: 12, minute: 0, second: 0 };
    for (const invalid of [{ year: NaN }, { day: 1.5 }, { hour: -1 }, { minute: 0.5 }]) {
      expect(() =>
        resolveCivilTimeToUtc({ parts: { ...parts, ...invalid }, ianaTimeZone: 'UTC' }),
      ).toThrowError(InvalidCalendarDateError);
    }
  });
  it.each(['2100-02-29T12:00', '2024-04-31T12:00', '2023-02-29T00:00'])(
    'rejects rollover %s',
    (localIso) => {
      expect(() => parseLocalIsoParts(localIso)).toThrowError(
        expect.objectContaining({ code: 'ERR_INVALID_CALENDAR_DATE' }),
      );
      expect(() => resolveCanonicalTimeContext({ ...observer, localIso })).toThrowError(
        expect.objectContaining({ code: 'ERR_INVALID_CALENDAR_DATE' }),
      );
    },
  );
  it.each(['2000-02-29T12:00', '2024-02-29T12:00', '2024-04-30T12:00'])(
    'accepts real date %s',
    (localIso) => {
      expect(parseLocalIsoParts(localIso).day).toBe(Number(localIso.slice(8, 10)));
    },
  );
  it('validates direct civil parts before precision normalization or offset conversion', () => {
    const parts = { year: 2100, month: 2, day: 29, hour: 12, minute: 0, second: 0 };
    expect(() =>
      resolveCivilTimeToUtc({ parts, ianaTimeZone: 'UTC', explicitUtcOffsetMinutes: 0 }),
    ).toThrowError(expect.objectContaining({ code: 'ERR_INVALID_CALENDAR_DATE' }));
    expect(() =>
      resolveCanonicalTimeContext({
        ...observer,
        civilParts: parts,
        timePrecision: 'unknown_hour',
      }),
    ).toThrowError(expect.objectContaining({ code: 'ERR_INVALID_CALENDAR_DATE' }));
  });
  it.each([
    { year: 2024, month: 1, day: 31 },
    { year: 2024, month: 2, day: 1, isLeapMonth: true },
    { year: 2024, month: -1, day: 1 },
    { year: 2024, month: 1, day: 0 },
    { year: 2024, month: 1, day: 1, hour: 24 },
  ])('rejects invalid lunar fields %j', (lunar) => {
    expect(() =>
      resolveCanonicalTimeContext({ ...observer, calendar: 'lunar', lunar }),
    ).toThrowError(expect.objectContaining({ code: 'ERR_INVALID_CALENDAR_DATE' }));
  });
  it('uses a stable coordinate error code', () => {
    expect(() =>
      resolveCanonicalTimeContext({ ...observer, latitudeDeg: NaN, localIso: '2024-01-01T12:00' }),
    ).toThrowError(expect.objectContaining({ code: 'ERR_INVALID_COORDINATE' }));
    expect(() =>
      resolveCanonicalTimeContext({ ...observer, longitudeDeg: 181, localIso: '2024-01-01T12:00' }),
    ).toThrowError(InvalidCoordinateError);
  });
  it('accepts real lunar month lengths and leap months', () => {
    const lunar = { year: 2023, month: 2, day: 1, isLeapMonth: true };
    const ctx = resolveCanonicalTimeContext({ ...observer, calendar: 'lunar', lunar });
    expect(ctx.lunarDate).toMatchObject({
      lunarYear: 2023,
      lunarMonth: 2,
      lunarDay: 1,
      isLeapMonth: true,
    });
    expect(() =>
      resolveCanonicalTimeContext({
        ...observer,
        calendar: 'lunar',
        lunar: { ...lunar, day: ctx.lunarDate.lunarMonthDayCount + 1 },
      }),
    ).toThrowError(InvalidCalendarDateError);
  });
});

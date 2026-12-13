import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext, findExactLichunUtcMs } from '../src/kernel/index.js';
import {
  evaluateHuangjiJingshi,
  HUANGJI_CYCLE_MASKS,
} from '../src/systems/huangji-jingshi/index.js';
const base = {
  ianaTimeZone: 'UTC',
  latitudeDeg: 0,
  longitudeDeg: 0,
  useTrueSolarTime: false,
} as const;
const time = resolveCanonicalTimeContext({ ...base, localIso: '2024-06-01T12:00:00' });
it('derives the sixty-circle sequence without a copied data table', () => {
  expect(HUANGJI_CYCLE_MASKS).toHaveLength(60);
  expect(new Set(HUANGJI_CYCLE_MASKS).size).toBe(60);
  expect(HUANGJI_CYCLE_MASKS.slice(0, 5)).toEqual([1, 33, 17, 49, 9]);
  expect([0, 63, 18, 45].some((mask) => HUANGJI_CYCLE_MASKS.includes(mask))).toBe(false);
});
it('matches independent annual and nested cycle anchors', () => {
  const result = evaluateHuangjiJingshi({ time, mode: 'year', year: 2024 });
  expect(result.intervals.yuan).toMatchObject({ startYear: -67016, endYearExclusive: 62584 });
  expect(result.intervals.hui).toMatchObject({
    index: 7,
    startYear: -2216,
    endYearExclusive: 8584,
  });
  expect(result.intervals.yun).toMatchObject({ startYear: 1744, endYearExclusive: 2104 });
  expect(result.intervals.sixty).toMatchObject({ startYear: 1984, endYearExclusive: 2044 });
  expect(result.hexagrams).toMatchObject({
    governing: { mask6: 30 },
    yun: { mask6: 62 },
    sixty: { mask6: 46 },
    ten: { mask6: 62 },
    annual: { mask6: 13 },
  });
  expect(evaluateHuangjiJingshi({ time, mode: 'year', year: 2012 }).hexagrams.annual.mask6).toBe(1);
  expect(evaluateHuangjiJingshi({ time, mode: 'year', year: 1984 }).hexagrams.annual.mask6).toBe(
    46,
  );
});
it('covers every supported year and rejects values outside 1900..2100', () => {
  for (let year = 1900; year <= 2100; year++) {
    const result = evaluateHuangjiJingshi({ time, mode: 'year', year });
    expect(result.intervals.shi.startYear).toBeLessThanOrEqual(year);
    expect(result.intervals.shi.endYearExclusive).toBeGreaterThan(year);
  }
  for (const year of [1899, 2101, NaN, 2024.1])
    expect(() => evaluateHuangjiJingshi({ time, mode: 'year', year })).toThrowError(
      expect.objectContaining({ code: 'ERR_OUT_OF_RANGE' }),
    );
});
it('uses an exact half-open Lichun boundary and exposes the v1 date mapping', () => {
  const boundary = findExactLichunUtcMs(2024);
  const context = (ms: number) =>
    resolveCanonicalTimeContext({ ...base, localIso: new Date(ms).toISOString().slice(0, 19) });
  expect(evaluateHuangjiJingshi({ time: context(boundary - 1000), mode: 'date' }).year).toBe(2023);
  const result = evaluateHuangjiJingshi({ time: context(boundary + 1000), mode: 'date' });
  expect(result.year).toBe(2024);
  expect(result.dateHexagrams?.mapping).toMatchObject({
    monthIndex: 0,
    normalizedDay: 1,
    xunIndex: 0,
  });
  expect(result.boundaryAlerts.length).toBeGreaterThan(0);
});

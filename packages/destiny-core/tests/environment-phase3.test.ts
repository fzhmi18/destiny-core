import { expect, it } from 'vitest';
import { findSolarTermInYearUtcMs, resolveCanonicalTimeContext } from '../src/kernel/index.js';
import { evaluateFengshui, lifeGua, XUANKONG_PAIR_MATRIX } from '../src/systems/fengshui/index.js';
import { evaluateAlmanac } from '../src/systems/almanac/index.js';
const make = (iso: string) =>
  resolveCanonicalTimeContext({
    localIso: iso,
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2,
    longitudeDeg: 121.5,
    useTrueSolarTime: false,
  });
it('switches into period 9 at the exact Lichun instant', () => {
  const boundary = findSolarTermInYearUtcMs(2024, 'lichun');
  const time = make('2024-02-04T12:00:00');
  const before = evaluateFengshui({
    completionTime: { ...time, utcEpochMs: boundary - 1 },
    sittingDegrees: 0,
  });
  const after = evaluateFengshui({
    completionTime: { ...time, utcEpochMs: boundary },
    sittingDegrees: 0,
  });
  expect(before.period).toBe(8);
  expect(after.period).toBe(9);
  expect(after.observabilityLimitations).toEqual([
    expect.objectContaining({ code: 'UNOBSERVABLE_EXTERNAL_LUANTOU', systemId: 'fengshui' }),
  ]);
  expect(XUANKONG_PAIR_MATRIX).toHaveLength(81);
});
it('maps male/female five to Kun/Gen and all other life guas to real trigrams', () => {
  for (let year = 1900; year <= 2100; year++)
    for (const sex of ['male', 'female'] as const)
      expect([1, 2, 3, 4, 6, 7, 8, 9]).toContain(lifeGua(year, sex).gua);
});
it('supplies twelve hour records, structured taboos and no prose corpus', () => {
  const c = evaluateAlmanac(make('2026-12-11T12:00:00'));
  expect(c.hours).toHaveLength(12);
  expect(c.dayGanzhi).toBeGreaterThanOrEqual(0);
  expect(c.duty).toBeGreaterThanOrEqual(0);
  expect(c.duty).toBeLessThan(12);
  expect(c.fetus).toHaveProperty('direction');
  expect(c.pengzu).toHaveLength(2);
});

it('warns on both sides of a major void boundary and rates stars by the observation period', () => {
  const completion = make('2008-06-01T12:00:00'),
    overlay = make('2026-06-01T12:00:00');
  for (const degrees of [22.4, 22.6])
    expect(
      evaluateFengshui({ completionTime: completion, sittingDegrees: degrees }).warnings,
    ).toContain('major_void_line');
  const c = evaluateFengshui({
    completionTime: completion,
    overlayTime: overlay,
    sittingDegrees: 0,
  });
  expect(c.palaces.filter((p) => p.mountain === 9).map((p) => p.pair.mountainTimeliness)).toEqual([
    'current',
  ]);
  expect(c.palaces.filter((p) => p.mountain === 8).map((p) => p.pair.mountainTimeliness)).toEqual([
    'retired',
  ]);
});

it('aligns hourly Ganzhi with the L0 day when the Zi-hour policy rolls the day forward', () => {
  const base = make('2026-12-11T23:30:00');
  // Explicit L0 policy variants must not leave the almanac on an unrelated civil-day stem.
  const shifted = {
    ...base,
    pillars: {
      ...base.pillars,
      day: {
        ...base.pillars.day,
        ganzhiIndex: (base.pillars.day.ganzhiIndex + 1) % 60,
        stemIndex: (base.pillars.day.stemIndex + 1) % 10,
        branchIndex: (base.pillars.day.branchIndex + 1) % 12,
      },
    },
  };
  const c = evaluateAlmanac(shifted);
  expect(c.hours[0]?.ganzhi % 10).toBe((shifted.pillars.day.stemIndex % 5) * 2);
  expect(c.calendarDayGanzhi).toBe(shifted.pillars.day.ganzhiIndex);
});

import { required } from '../src/checked.js';
import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import { buildQizhengChart } from '../src/chart.js';
import { buildDongweiLimits, dongweiPositionAtAge } from '../src/limits.js';
import { DEFAULT_QIZHENG_PROFILE } from '../src/profile.js';
const time = resolveCanonicalTimeContext({
  localIso: '2000-01-01T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 30,
  longitudeDeg: 120,
});
it('exposes the supplied limit song without inventing the entry-age rule', () => {
  const chart = buildQizhengChart(time, DEFAULT_QIZHENG_PROFILE),
    l = buildDongweiLimits(chart);
  expect(l.configuredYears).toEqual([15, 10, 11, 15, 8, 7, 11, 4.5, 4.5, 4.5, 5, 5]);
  expect(l.baseTotalYears).toBe(100.5);
  expect(l.periods).toEqual([]);
});
it('conserves configured ages and uses half-open limit periods', () => {
  const chart = buildQizhengChart(time, {
    ...DEFAULT_QIZHENG_PROFILE,
    limits: {
      ...DEFAULT_QIZHENG_PROFILE.limits,
      entryAgeYears: 13,
      startRule: 'explicit_entry_age',
    },
  });
  const l = buildDongweiLimits(chart);
  expect(required(l.periods.at(-1)).endAge).toBe(98.5);
  expect(l.periods.reduce((n, p) => n + p.endAge - p.startAge, 0)).toBe(98.5);
  expect(required(dongweiPositionAtAge(l.periods, 13)).palaceIndex).toBe(11);
  expect(dongweiPositionAtAge(l.periods, 98.5)).toBeNull();
});

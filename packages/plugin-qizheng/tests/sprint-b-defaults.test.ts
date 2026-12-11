import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import { buildQizhengChart } from '../src/chart.js';
import { DEFAULT_QIZHENG_PROFILE, QizhengRuleProfileSchema } from '../src/profile.js';
import { computeZiqiLongitude } from '../src/astronomy.js';
import { buildQizhengLimits, zhuluoPositionsAtAge } from '../src/limits.js';
import { locateMansion } from '../src/mansions.js';
import { required } from '../src/checked.js';
import { evaluateConfiguredDignities } from '../src/dignities.js';
import { mansionBaselineAtUtc } from '../src/baselines.js';
import { buildDongweiLimits } from '../src/limits.js';

it('ships a complete, gapless default mansion circuit with exact half-open boundaries', () => {
  const p = QizhengRuleProfileSchema.parse(DEFAULT_QIZHENG_PROFILE);
  const table = required(p.mansionRegistry);
  expect(table.boundaries).toHaveLength(28);
  let width = 0;
  for (let i = 0; i < 28; i++) {
    const start = required(table.boundaries[i]);
    const end = required(table.boundaries[(i + 1) % 28]);
    width += (end.startArcseconds - start.startArcseconds + 1296000) % 1296000;
    expect(locateMansion(start.startArcseconds / 3600, table).code).toBe(start.code);
    expect(locateMansion((start.startArcseconds - 0.01) / 3600, table).index).toBe((i + 27) % 28);
  }
  expect(width).toBe(1296000);
  expect(required(table.boundaries[0]).startArcseconds).toBe(720960);
});
it('keeps precession independent of intermediate snapshots and preserves explicit overrides', () => {
  const table = required(DEFAULT_QIZHENG_PROFILE.mansionRegistry);
  const base = Date.parse(required(table.epochUtcIso));
  const step = (365.25 * 86400000 * 0.4) / required(table.precessionArcsecondsPerYear);
  const once = mansionBaselineAtUtc(table, base + step);
  expect(mansionBaselineAtUtc(once, base + 2 * step).boundaries).toEqual(
    mansionBaselineAtUtc(table, base + 2 * step).boundaries,
  );
  const profile = {
    ...DEFAULT_QIZHENG_PROFILE,
    zodiacAndMansionBasis: 'ancient_fixed_mansion' as const,
    mansionRegistry: { ...table, precessionArcsecondsPerYear: 0 },
  };
  const chart = buildQizhengChart(
    resolveCanonicalTimeContext({
      localIso: '2000-01-01T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 30,
      longitudeDeg: 120,
    }),
    profile,
  );
  expect(chart.profile.mansionRegistry?.boundaries).toEqual(table.boundaries);
  expect(
    buildDongweiLimits({
      ...chart,
      profile: {
        ...chart.profile,
        limits: { ...chart.profile.limits, startRule: 'pending_collation' },
      },
    }).periods,
  ).toEqual([]);
});
it('publishes the Qing Ziqi sexagesimal anchor and exact rate-derived cycle', () => {
  const epoch = required(DEFAULT_QIZHENG_PROFILE.ziqiEpoch);
  const t = Date.parse(epoch.anchorUtcIso);
  expect(epoch.anchorLongitudeDeg).toBeCloseTo(137.8374675925926, 10);
  expect(computeZiqiLongitude(t, epoch)).toBeCloseTo(137.8374675925926, 10);
  expect(computeZiqiLongitude(t + 86400000, epoch) - epoch.anchorLongitudeDeg).toBeCloseTo(
    126.720777 / 3600,
    10,
  );
  expect(computeZiqiLongitude(t + epoch.periodDays * 86400000, epoch)).toBeCloseTo(
    epoch.anchorLongitudeDeg,
    8,
  );
});
it('runs all eleven stars, six dignity states and Dongwei/Zhuluo without custom configuration', () => {
  const chart = buildQizhengChart(
    resolveCanonicalTimeContext({
      localIso: '2000-01-01T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 30,
      longitudeDeg: 120,
    }),
    DEFAULT_QIZHENG_PROFILE,
  );
  expect(chart.stars.every((s) => s.available && s.mansion !== null)).toBe(true);
  expect(
    chart.stars.every((s) =>
      evaluateConfiguredDignities(chart, s).states.every((d) => typeof d.matched === 'boolean'),
    ),
  ).toBe(true);
  const limits = buildQizhengLimits(chart);
  expect(limits.dongwei?.periods).toHaveLength(12);
  expect(limits.dongwei?.configuredYears).toEqual([
    15, 10, 11, 15, 8, 7, 11, 4.5, 4.5, 4.5, 5, 4.5,
  ]);
  expect(zhuluoPositionsAtAge(chart, 20)).toHaveLength(3);
  expect(limits.zhuluo?.slices.length).toBeGreaterThan(0);
});

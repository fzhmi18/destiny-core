import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import { buildQizhengChart } from '../src/chart.js';
import { DEFAULT_QIZHENG_PROFILE, QizhengRuleProfileSchema } from '../src/profile.js';
import { searchAngularContacts } from '../src/event-search.js';
import { evaluateDignityRule } from '../src/dignities.js';
import { required } from '../src/checked.js';
import { buildDongweiLimits, zhuluoPositionsAtAge } from '../src/limits.js';
const clock = {
  localIso: '2024-06-21T12:00:00',
  ianaTimeZone: 'UTC',
  latitudeDeg: 78,
  longitudeDeg: 15,
};
it.each(['2024-06-21T12:00:00', '2024-12-21T12:00:00'])(
  'uses L0 solar altitude in polar conditions at %s',
  (localIso) => {
    const time = resolveCanonicalTimeContext({ ...clock, localIso }),
      c = buildQizhengChart(time, DEFAULT_QIZHENG_PROFILE);
    expect(c.dayBirth).toBe(time.diurnal.sunAltitudeDeg >= 0);
  },
);
it('rejects unknown hours, repeated/missing solar correction, and frame mismatches', () => {
  expect(() =>
    buildQizhengChart(
      resolveCanonicalTimeContext({ ...clock, timePrecision: 'unknown_hour' }),
      DEFAULT_QIZHENG_PROFILE,
    ),
  ).toThrow(/hour/i);
  expect(() =>
    buildQizhengChart(
      resolveCanonicalTimeContext({ ...clock, useTrueSolarTime: false }),
      DEFAULT_QIZHENG_PROFILE,
    ),
  ).toThrow(/solar/i);
  expect(() =>
    resolveCanonicalTimeContext({ ...clock, alreadyTrueSolarCorrected: true }),
  ).toThrow();
  expect(() =>
    QizhengRuleProfileSchema.parse({
      ...DEFAULT_QIZHENG_PROFILE,
      zodiacAndMansionBasis: 'sidereal_true_mansion',
    }),
  ).toThrow();
});
it('excludes an exact contact at the exclusive end and rejects unbounded step counts', () => {
  expect(
    searchAngularContacts({
      startUtcMs: 0,
      endUtcMs: 86400000,
      stepDays: 1,
      toleranceSeconds: 1,
      residual: (t) => t / 86400000 - 1,
    }),
  ).toEqual([]);
  expect(() =>
    searchAngularContacts({
      startUtcMs: 0,
      endUtcMs: 86400000,
      stepDays: 1e-12,
      toleranceSeconds: 1,
      residual: () => 1,
    }),
  ).toThrow(/budget/);
});
it('keeps configured dignity intervals half-open and pending rules unknown', () => {
  const chart = buildQizhengChart(resolveCanonicalTimeContext(clock), DEFAULT_QIZHENG_PROFILE);
  const sun = required(chart.stars.find((s) => s.star === 'sun'));
  const rule = {
    ruleId: 'custom:interval',
    star: 'sun' as const,
    state: 'wang' as const,
    signIndex: null,
    mansionCode: null,
    fromDegree: 0,
    untilDegree: 10,
    source: 'synthetic',
    calibrationStatus: 'custom' as const,
  };
  expect(evaluateDignityRule(rule, { ...sun, longitudeDeg: 0 })).toBe(true);
  expect(evaluateDignityRule(rule, { ...sun, longitudeDeg: 10 })).toBe(false);
  expect(evaluateDignityRule({ ...rule, calibrationStatus: 'pending_collation' }, sun)).toBeNull();
});
it('executes explicit degree-folding and three paths without assigning them an uncollated school formula', () => {
  const chart = buildQizhengChart(resolveCanonicalTimeContext(clock), {
    ...DEFAULT_QIZHENG_PROFILE,
    limitSystem: 'both',
    limits: {
      ...DEFAULT_QIZHENG_PROFILE.limits,
      startRule: 'explicit_entry_age',
      entryAgeModel: { referenceDegree: 0, yearsAtReference: 10, yearsPerDegree: 1 / 3 },
      zhuluoStartsDeg: [0, 120, 240],
      zhuluoStartsBasis: 'absolute',
      zhuluoRatesDegPerYear: [1, 2, 3],
    },
  });
  const limits = buildDongweiLimits(chart);
  expect(limits.entryAgeYears).toBeCloseTo(10 + (chart.lifeLongitudeDeg % 30) / 3);
  expect(zhuluoPositionsAtAge(chart, 10)?.map((p) => p.longitudeDeg)).toEqual([10, 140, 270]);
});

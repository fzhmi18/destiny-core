import { describe, expect, it } from 'vitest';
import {
  createSeededRng,
  DEFAULT_ORTHODOX_PROFILE,
  resolveCanonicalTimeContext,
  searchExactSolarTermUtcMs,
  executeDestinyDag,
  runInvariantChecks,
  ALL_QUESTION_DOMAINS,
} from 'destiny-core';
import {
  DEFAULT_LIUREN_PROFILE,
  LiurenInputSchema,
  liurenPlugin,
  resolveCasting,
  checkLiurenInvariants,
} from '../src/index.js';
import type { LiurenRuleProfile } from '../src/index.js';

const time = {
  localIso: '2024-08-12T10:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
};
function cast(
  localIso: string,
  profile: LiurenRuleProfile,
  input: unknown = {},
  seed = 'boundary',
) {
  const timeContext = resolveCanonicalTimeContext({
    ...time,
    localIso,
    useTrueSolarTime: false,
    explicitUtcOffsetMinutes: 0,
    ianaTimeZone: 'Etc/UTC',
  });
  return resolveCasting(
    {
      timeContext,
      ruleProfile: DEFAULT_ORTHODOX_PROFILE,
      mode: 'full',
      rng: createSeededRng(seed),
    },
    LiurenInputSchema.parse(input),
    profile,
  );
}
describe('Liuren astronomical boundaries, reproducibility and L5 negative controls', () => {
  it('changes month general at exact Zhongqi, with both policies on the same L0 astronomy', () => {
    const crossing = searchExactSolarTermUtcMs(330, Date.UTC(2024, 1, 10), 20);
    const before = new Date(crossing - 10000).toISOString().slice(0, 19),
      after = new Date(crossing + 10000).toISOString().slice(0, 19);
    for (const monthGeneralPolicy of ['zhongqi_solar_term', 'true_sun_longitude'] as const) {
      const p = { ...DEFAULT_LIUREN_PROFILE, monthGeneralPolicy };
      expect(cast(before, p).casting.monthGeneral).toBe(0);
      expect(cast(after, p).casting.monthGeneral).toBe(11);
    }
  });
  it('uses actual clock day/night for living hours, not the selected casting hour', () => {
    const f = cast('2024-08-12T12:00:00', DEFAULT_LIUREN_PROFILE, {
      casting: { kind: 'living_hour', hourBranchIndex: 0 },
    });
    expect(f.casting.hourBranch).toBe(0);
    expect(f.casting.clockHour).toBe(6);
    expect(f.casting.isDaytime).toBe(true);
    expect(cast('2024-08-12T04:59:59', DEFAULT_LIUREN_PROFILE).casting.isDaytime).toBe(false);
    expect(cast('2024-08-12T05:00:00', DEFAULT_LIUREN_PROFILE).casting.isDaytime).toBe(true);
    expect(cast('2024-08-12T17:00:00', DEFAULT_LIUREN_PROFILE).casting.isDaytime).toBe(false);
  });
  it('takes precise local sunrise/sunset from L0', () => {
    const t = resolveCanonicalTimeContext(time);
    expect(t.diurnal.sunriseUtcMs).not.toBeNull();
    const sunrise = t.diurnal.sunriseUtcMs as number;
    const profile = {
      ...DEFAULT_LIUREN_PROFILE,
      dayNightBoundary: 'local_sunrise_sunset' as const,
    };
    expect(
      cast(new Date(sunrise - 10000).toISOString().slice(0, 19), profile).casting.isDaytime,
    ).toBe(false);
    expect(
      cast(new Date(sunrise + 10000).toISOString().slice(0, 19), profile).casting.isDaytime,
    ).toBe(true);
  });
  it('replays lot casting from SeededRng and maps positive reports with one as Zi', () => {
    const input = { casting: { kind: 'lot' } };
    expect(cast('2024-08-12T12:00:00', DEFAULT_LIUREN_PROFILE, input)).toEqual(
      cast('2024-08-12T12:00:00', DEFAULT_LIUREN_PROFILE, input),
    );
    expect(
      cast('2024-08-12T12:00:00', DEFAULT_LIUREN_PROFILE, input, 'other').casting.seedFingerprint,
    ).not.toBe(cast('2024-08-12T12:00:00', DEFAULT_LIUREN_PROFILE, input).casting.seedFingerprint);
    for (const [number, branch] of [
      [1, 0],
      [12, 11],
      [13, 0],
    ]) {
      expect(
        cast('2024-08-12T12:00:00', DEFAULT_LIUREN_PROFILE, {
          casting: { kind: 'reported_number', number },
        }).casting.hourBranch,
      ).toBe(branch);
    }
    expect(() =>
      LiurenInputSchema.parse({ casting: { kind: 'reported_number', number: 0 } }),
    ).toThrow();
  });
  it('passes every question domain and rejects corrupt chart and missing workbench nodes', () => {
    for (const questionDomain of ALL_QUESTION_DOMAINS) {
      const graph = executeDestinyDag({
        time,
        plugins: [liurenPlugin],
        questionDomain,
        systemInputs: { liuren: { timingHorizonDays: 1 } },
      });
      expect(runInvariantChecks(graph, { plugins: [liurenPlugin] }).passed).toBe(true);
      const corrupt = {
        ...graph,
        nodes: graph.nodes.map((n) =>
          n.nodeId === 'liuren:LR1'
            ? { ...n, payload: { ...n.payload, chart: { dayGanzhiIndex: -1 } } }
            : n,
        ),
      };
      expect(
        checkLiurenInvariants(corrupt).some((v) => v.code === 'INV_LIUREN_INVALID_FOUNDATION'),
      ).toBe(true);
      const brokenPlate = {
        ...graph,
        nodes: graph.nodes.map((n) =>
          n.nodeId === 'liuren:LR1'
            ? {
                ...n,
                payload: {
                  ...n.payload,
                  chart: {
                    ...(n.payload.chart as Record<string, unknown>),
                    heaven: Array.from({ length: 12 }, () => 0),
                  },
                },
              }
            : n,
        ),
      };
      expect(
        checkLiurenInvariants(brokenPlate).some((v) => v.code === 'INV_LIUREN_CHART_MISMATCH'),
      ).toBe(true);
      const brokenGenerals = {
        ...graph,
        nodes: graph.nodes.map((n) =>
          n.nodeId === 'liuren:LR1' ? { ...n, payload: { ...n.payload, branches: [] } } : n,
        ),
      };
      expect(
        checkLiurenInvariants(brokenGenerals).some(
          (v) => v.code === 'INV_LIUREN_GENERAL_BIJECTION',
        ),
      ).toBe(true);
      expect(
        checkLiurenInvariants({
          ...graph,
          nodes: graph.nodes.filter((n) => n.nodeId !== 'liuren:LR4'),
        }).some((v) => v.code === 'INV_LIUREN_MISSING_NODE'),
      ).toBe(true);
    }
  });
});

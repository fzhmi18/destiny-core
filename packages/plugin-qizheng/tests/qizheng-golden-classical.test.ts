import { describe, expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import { MANSIONS_28, normalizeDegrees360, type Wuxing } from 'destiny-core/primitives';
import { buildQizhengChart } from '../src/chart.js';
import { DEFAULT_QIZHENG_PROFILE } from '../src/profile.js';
import { classifyQizhengRelation, evaluateQizhengRelationships } from '../src/relationships.js';
import { buildQizhengLimits, dongweiPositionAtAge, zhuluoPositionsAtAge } from '../src/limits.js';
import { locateMansion } from '../src/mansions.js';
import { required } from '../src/checked.js';

const EQUAL_MANSION_TABLE = {
  registryId: 'golden:equal28',
  source: 'independent golden verification table',
  calibrationStatus: 'custom' as const,
  coordinateFrame: 'tropical_ecliptic_of_date' as const,
  boundaries: MANSIONS_28.map((m, i) => ({
    code: m.code,
    startArcseconds: Math.floor((i * 1296000) / 28),
  })),
};

const GOLDEN_PROFILE = {
  ...DEFAULT_QIZHENG_PROFILE,
  mansionRegistry: EQUAL_MANSION_TABLE,
  ziqiEpochPolicy: 'custom_epoch' as const,
  ziqiEpoch: {
    anchorUtcIso: '2000-01-01T12:00:00Z',
    anchorLongitudeDeg: 15,
    periodDays: 10227,
    source: 'independent 28-year Ziqi constant-rate reference',
    calibrationStatus: 'custom' as const,
  },
  limitSystem: 'both' as const,
  limits: {
    ...DEFAULT_QIZHENG_PROFILE.limits,
    startRule: 'explicit_entry_age' as const,
    entryAgeYears: 10,
    zhuluoStartsDeg: [0, 120, 240] as const,
    zhuluoRatesDegPerYear: [10, 12, 15] as const,
  },
};

describe('Qizheng Siyu Independent Classical Golden Suite', () => {
  // 1. All 25 (5x5) En/Yong/Chou/Nan Wuxing relations (including non-exclusive yong+nan overlap)
  const WUXING_LIST: readonly Wuxing[] = ['wood', 'fire', 'earth', 'metal', 'water'];
  const EXPECTED_EN_YONG_CHOU_NAN: Readonly<Record<string, readonly string[]>> = {
    // core = wood (benefactor = water, wealth = earth, killer = metal, output = fire)
    'water->wood': ['en'],
    'wood->wood': ['yong'],
    'earth->wood': ['yong', 'nan'], // earth is wealth (yong) AND controls benefactor water (nan)!
    'metal->wood': ['chou', 'nan'],
    'fire->wood': ['idle'],
    // core = fire (benefactor = wood, wealth = metal, killer = water, output = earth)
    'wood->fire': ['en'],
    'fire->fire': ['yong'],
    'metal->fire': ['yong', 'nan'],
    'water->fire': ['chou', 'nan'],
    'earth->fire': ['idle'],
    // core = earth (benefactor = fire, wealth = water, killer = wood, output = metal)
    'fire->earth': ['en'],
    'earth->earth': ['yong'],
    'water->earth': ['yong', 'nan'],
    'wood->earth': ['chou', 'nan'],
    'metal->earth': ['idle'],
    // core = metal (benefactor = earth, wealth = wood, killer = fire, output = water)
    'earth->metal': ['en'],
    'metal->metal': ['yong'],
    'wood->metal': ['yong', 'nan'],
    'fire->metal': ['chou', 'nan'],
    'water->metal': ['idle'],
    // core = water (benefactor = metal, wealth = fire, killer = earth, output = wood)
    'metal->water': ['en'],
    'water->water': ['yong'],
    'fire->water': ['yong', 'nan'],
    'earth->water': ['chou', 'nan'],
    'wood->water': ['idle'],
  };

  const enYongCases = WUXING_LIST.flatMap((core) =>
    WUXING_LIST.map((source) => ({
      key: `${source}->${core}`,
      source,
      core,
      expected: required(EXPECTED_EN_YONG_CHOU_NAN[`${source}->${core}`]),
    })),
  );

  it.each(enYongCases)(
    'En/Yong/Chou/Nan classification for $key',
    ({ source, core, expected }) => {
      const res = classifyQizhengRelation(source, core);
      expect(res.labels).toEqual(expected);
    },
  );

  // 2. Ziqi 28-year (10227-day) forward longitude progression across multiple dates
  const ZIQI_DATES = [
    { iso: '2000-01-01T12:00:00', elapsedDays: 0 },
    { iso: '2007-01-01T12:00:00', elapsedDays: 2557 },
    { iso: '2014-01-01T12:00:00', elapsedDays: 5114 },
    { iso: '2024-08-12T12:00:00', elapsedDays: 8990 },
    { iso: '2028-01-01T12:00:00', elapsedDays: 10227 },
  ];

  it.each(ZIQI_DATES)(
    'Ziqi longitude progresses at exact 360/10227 deg/day on $iso',
    ({ iso, elapsedDays }) => {
      const t = resolveCanonicalTimeContext({
        localIso: iso,
        explicitUtcOffsetMinutes: 0,
        latitudeDeg: 31.23,
        longitudeDeg: 121.47,
        useTrueSolarTime: true,
      });
      const chart = buildQizhengChart(t, GOLDEN_PROFILE);
      const ziqi = required(chart.stars.find((s) => s.star === 'ziqi'));
      const expectedLon = normalizeDegrees360(15 + (elapsedDays * 360) / 10227);
      expect(ziqi.longitudeDeg).toBeCloseTo(expectedLon, 4);
      expect(ziqi.mansion?.code).toBe(locateMansion(expectedLon, EQUAL_MANSION_TABLE).code);
    },
  );

  // 3. Mansion placement, degree ruler, and En/Yong matrix
  it('verifies complete chart mansion placement and 22-row relationship matrix', () => {
    const t = resolveCanonicalTimeContext({
      localIso: '1995-04-18T09:15:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    });
    const chart = buildQizhengChart(t, GOLDEN_PROFILE);
    expect(chart.stars).toHaveLength(11);
    expect(chart.degreeRuler).toBeTruthy();
    for (const s of chart.stars) {
      expect(s.longitudeDeg).not.toBeNull();
      expect(s.mansion?.code).toBe(
        locateMansion(s.longitudeDeg as number, EQUAL_MANSION_TABLE).code,
      );
    }
    const rel = evaluateQizhengRelationships(chart);
    expect(rel.matrix).toHaveLength(22);
  });

  // 4. Dongwei + Zhuluo Dual Limits
  it('verifies Dongwei 12-palace progression and Zhuluo 3-path dual limits', () => {
    const t = resolveCanonicalTimeContext({
      localIso: '1995-04-18T09:15:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    });
    const chart = buildQizhengChart(t, GOLDEN_PROFILE);
    const limits = buildQizhengLimits(chart);
    expect(limits.limitSystem).toBe('both');
    const dongwei = required(limits.dongwei);
    expect(dongwei.periods).toHaveLength(12);
    expect(dongwei.entryAgeYears).toBe(10);
    const posAge0 = required(dongweiPositionAtAge(dongwei.periods, 0));
    const posAge15 = required(dongweiPositionAtAge(dongwei.periods, 15));
    expect(posAge0.palaceIndex).toBe(0);
    expect(posAge15.palaceIndex).not.toBe(posAge0.palaceIndex);

    const zhuluoAge10 = required(zhuluoPositionsAtAge(chart, 10));
    expect(zhuluoAge10).toHaveLength(3);
    expect(required(zhuluoAge10[0]).mansion).not.toBeNull();
  });
});

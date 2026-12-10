import { describe, expect, it } from 'vitest';
import {
  executeDestinyDag,
  findExactLichunUtcMs,
  resolveCanonicalTimeContext,
  runInvariantChecks,
  type BoundarySensitivityKind,
  type CanonicalTimeContext,
  type CanonicalTimeInput,
  type PolarDayNightStatus,
  type SolarTermCode,
} from 'destiny-core';

interface GoldenExtremeCase {
  readonly id: string;
  readonly category:
    | 'lichun_1min'
    | 'zi_hour_boundary'
    | 'china_dst_historical'
    | 'lunar_leap_month'
    | 'cross_century_1900_2100'
    | 'polar_high_latitude'
    | 'southern_hemisphere_and_extremes';
  readonly input: CanonicalTimeInput;
  readonly assertFn: (ctx: CanonicalTimeContext) => void;
}

function isoUtcMinusPlusSec(utcMs: number, deltaSec: number): string {
  return new Date(utcMs + deltaSec * 1000).toISOString().slice(0, 19);
}

// Precompute exact astronomical Lichun UTC instants for 5 benchmark years (10 cases: -60s and +60s)
const LICHUN_YEARS: readonly { year: number; prevYearGz: number; nextYearGz: number }[] = [
  { year: 1984, prevYearGz: 59, nextYearGz: 0 }, // Gui-Hai (59) -> Jia-Zi (0)
  { year: 2000, prevYearGz: 15, nextYearGz: 16 }, // Ji-Mao (15) -> Geng-Chen (16)
  { year: 2023, prevYearGz: 38, nextYearGz: 39 }, // Ren-Yin (38) -> Gui-Mao (39)
  { year: 2024, prevYearGz: 39, nextYearGz: 40 }, // Gui-Mao (39) -> Jia-Chen (40)
  { year: 2025, prevYearGz: 40, nextYearGz: 41 }, // Jia-Chen (40) -> Yi-Si (41)
];

const LICHUN_CASES: GoldenExtremeCase[] = LICHUN_YEARS.flatMap(
  ({ year, prevYearGz, nextYearGz }) => {
    const exactMs = findExactLichunUtcMs(year);
    return [
      {
        id: `LC-${year}-minus-1m`,
        category: 'lichun_1min' as const,
        input: {
          localIso: isoUtcMinusPlusSec(exactMs, -60),
          explicitUtcOffsetMinutes: 0,
          latitudeDeg: 39.9042,
          longitudeDeg: 116.4074,
        },
        assertFn: (ctx: CanonicalTimeContext) => {
          expect(ctx.pillars.year.ganzhiIndex).toBe(prevYearGz);
          expect(ctx.pillars.month.branchIndex).toBe(1); // Chou month before Lichun
          expect(ctx.solarTerms.currentTerm.code).toBe<SolarTermCode>('dahan');
          expect(
            ctx.boundaryAlerts.some(
              (a) => a.kind === ('SOLAR_TERM_CROSSING' satisfies BoundarySensitivityKind),
            ),
          ).toBe(true);
        },
      },
      {
        id: `LC-${year}-plus-1m`,
        category: 'lichun_1min' as const,
        input: {
          localIso: isoUtcMinusPlusSec(exactMs, 60),
          explicitUtcOffsetMinutes: 0,
          latitudeDeg: 39.9042,
          longitudeDeg: 116.4074,
        },
        assertFn: (ctx: CanonicalTimeContext) => {
          expect(ctx.pillars.year.ganzhiIndex).toBe(nextYearGz);
          expect(ctx.pillars.month.branchIndex).toBe(2); // Yin month immediately after Lichun
          expect(ctx.solarTerms.currentTerm.code).toBe<SolarTermCode>('lichun');
          expect(ctx.boundaryAlerts.some((a) => a.kind === 'SOLAR_TERM_CROSSING')).toBe(true);
        },
      },
    ];
  },
);

// 10 Early/Late Zi & Midnight rollover cases (at 120E standard clock to isolate exact second boundaries + True Solar shift)
const ZI_HOUR_CASES: GoldenExtremeCase[] = [
  {
    id: 'ZI-01-hai-end-22-59',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-15T22:59:00',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.hour?.branchIndex).toBe(11); // Hai
      expect(ctx.ziEvaluation.isLateZiWindow).toBe(false);
    },
  },
  {
    id: 'ZI-02-late-zi-split-23-01',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-15T23:01:00',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
      ziHourMode: 'same_day_split',
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.hour?.branchIndex).toBe(0);
      expect(ctx.ziEvaluation.isLateZiWindow).toBe(true);
      expect(ctx.ziEvaluation.dayPillarDateOffsetDays).toBe(0);
      expect(ctx.ziEvaluation.hourStemDateOffsetDays).toBe(1);
      expect(ctx.boundaryAlerts.some((a) => a.kind === 'ZI_HOUR_BOUNDARY')).toBe(true);
    },
  },
  {
    id: 'ZI-03-late-zi-next-day-23-01',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-15T23:01:00',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
      ziHourMode: 'next_day',
    },
    assertFn: (ctx) => {
      expect(ctx.ziEvaluation.dayPillarDateOffsetDays).toBe(1);
      expect(ctx.ziEvaluation.hourStemDateOffsetDays).toBe(1);
    },
  },
  {
    id: 'ZI-04-late-zi-roll00-23-30',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-15T23:30:00',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
      ziHourMode: 'roll_day_at_00',
    },
    assertFn: (ctx) => {
      expect(ctx.ziEvaluation.dayPillarDateOffsetDays).toBe(0);
      expect(ctx.ziEvaluation.hourStemDateOffsetDays).toBe(0);
    },
  },
  {
    id: 'ZI-05-late-zi-23-59-59',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-15T23:59:59',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
      ziHourMode: 'split_early_late_23',
    },
    assertFn: (ctx) => {
      expect(ctx.ziEvaluation.isLateZiWindow).toBe(true);
      expect(ctx.boundaryAlerts.some((a) => a.kind === 'MIDNIGHT_BOUNDARY')).toBe(true);
    },
  },
  {
    id: 'ZI-06-early-zi-00-00-00',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-16T00:00:00',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
    },
    assertFn: (ctx) => {
      expect(ctx.ziEvaluation.isLateZiWindow).toBe(false);
      expect(ctx.pillars.hour?.branchIndex).toBe(0);
      expect(ctx.boundaryAlerts.some((a) => a.kind === 'MIDNIGHT_BOUNDARY')).toBe(true);
    },
  },
  {
    id: 'ZI-07-early-zi-00-30',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-16T00:30:00',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.hour?.branchIndex).toBe(0);
      expect(ctx.ziEvaluation.dayPillarDateOffsetDays).toBe(0);
    },
  },
  {
    id: 'ZI-08-early-zi-00-59-59',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-16T00:59:59',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.hour?.branchIndex).toBe(0);
      expect(ctx.boundaryAlerts.some((a) => a.kind === 'SHICHEN_BOUNDARY')).toBe(true);
    },
  },
  {
    id: 'ZI-09-chou-start-01-00-01',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-16T01:00:01',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.hour?.branchIndex).toBe(1); // Chou
    },
  },
  {
    id: 'ZI-10-true-solar-pulls-23-15-back-to-hai-in-chengdu',
    category: 'zi_hour_boundary',
    input: {
      localIso: '2024-04-15T23:15:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 30.5728,
      longitudeDeg: 104.0668, // -63.7 min longitude offset pulls 23:15 -> ~22:11 Hai hour!
      useTrueSolarTime: true,
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.hour?.branchIndex).toBe(11); // Pulled back from Zi(0) to Hai(11)!
      expect(ctx.ziEvaluation.isLateZiWindow).toBe(false);
    },
  },
];

// 12 China PRC (1986-1991) & Republican (1919, 1945-1949) Historical DST cases
const CHINA_DST_CASES: GoldenExtremeCase[] = [
  {
    id: 'DST-1986-summer-beijing',
    category: 'china_dst_historical',
    input: {
      localIso: '1986-07-01T09:30:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.dstOffsetMinutes).toBe(60),
  },
  {
    id: 'DST-1987-summer-shanghai',
    category: 'china_dst_historical',
    input: {
      localIso: '1987-06-15T23:20:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    },
    assertFn: (ctx) => {
      expect(ctx.civilResolution.dstOffsetMinutes).toBe(60);
      // 23:20 CDT -> 22:20 CST -> Hai hour, not Zi!
      expect(ctx.pillars.hour?.branchIndex).toBe(11);
    },
  },
  {
    id: 'DST-1988-spring-forward-gap',
    category: 'china_dst_historical',
    input: {
      localIso: '1988-04-17T02:30:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => {
      expect(ctx.civilResolution.wasInSpringGap).toBe(true);
      expect(ctx.timeConfidence).toBe('heuristic');
      expect(ctx.boundaryAlerts.some((a) => a.kind === 'DST_TRANSITION')).toBe(true);
    },
  },
  {
    id: 'DST-1989-autumn-fold-earlier',
    category: 'china_dst_historical',
    input: {
      localIso: '1989-09-17T01:30:00',
      ianaTimeZone: 'Asia/Shanghai',
      disambiguateFold: 'earlier',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => {
      expect(ctx.civilResolution.wasInAutumnFold).toBe(true);
      expect(ctx.civilResolution.dstOffsetMinutes).toBe(60);
    },
  },
  {
    id: 'DST-1989-autumn-fold-later',
    category: 'china_dst_historical',
    input: {
      localIso: '1989-09-17T01:30:00',
      ianaTimeZone: 'Asia/Shanghai',
      disambiguateFold: 'later',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => {
      expect(ctx.civilResolution.wasInAutumnFold).toBe(true);
      expect(ctx.civilResolution.dstOffsetMinutes).toBe(0);
    },
  },
  {
    id: 'DST-1990-summer-guangzhou',
    category: 'china_dst_historical',
    input: {
      localIso: '1990-08-08T15:10:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 23.13,
      longitudeDeg: 113.26,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.dstOffsetMinutes).toBe(60),
  },
  {
    id: 'DST-1991-final-prc-season',
    category: 'china_dst_historical',
    input: {
      localIso: '1991-09-01T12:00:00',
      ianaTimeZone: 'Asia/Beijing',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.dstOffsetMinutes).toBe(60),
  },
  {
    id: 'DST-1992-abolished-zero-dst',
    category: 'china_dst_historical',
    input: {
      localIso: '1992-07-01T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.dstOffsetMinutes).toBe(0),
  },
  {
    id: 'DST-ROC-1919-shanghai-trial',
    category: 'china_dst_historical',
    input: {
      localIso: '1919-07-01T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.dstOffsetMinutes).toBe(60),
  },
  {
    id: 'DST-ROC-1946-nanjing-national',
    category: 'china_dst_historical',
    input: {
      localIso: '1946-07-15T10:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 32.06,
      longitudeDeg: 118.79,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.dstOffsetMinutes).toBe(60),
  },
  {
    id: 'DST-ROC-1947-extended-october',
    category: 'china_dst_historical',
    input: {
      localIso: '1947-10-15T10:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.dstOffsetMinutes).toBe(60),
  },
  {
    id: 'DST-ROC-1948-chongqing-inland',
    category: 'china_dst_historical',
    input: {
      localIso: '1948-07-20T14:00:00',
      ianaTimeZone: 'Asia/Chongqing',
      latitudeDeg: 29.56,
      longitudeDeg: 106.55,
    },
    assertFn: (ctx) => {
      expect(ctx.civilResolution.standardUtcOffsetMinutes).toBe(420);
      expect(ctx.civilResolution.dstOffsetMinutes).toBe(60);
    },
  },
];

// 10 Lunar Leap Month & New Year Stagger cases
const LUNAR_LEAP_CASES: GoldenExtremeCase[] = [
  {
    id: 'LUN-2023-leap-2nd-month-15th',
    category: 'lunar_leap_month',
    input: {
      calendar: 'lunar',
      lunar: { year: 2023, month: 2, isLeapMonth: true, day: 15, hour: 12 },
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => {
      expect(ctx.lunarDate.isLeapMonth).toBe(true);
      expect(ctx.lunarDate.lunarMonth).toBe(2);
      expect(ctx.effectiveSolarDate).toMatchObject({ year: 2023, month: 4, day: 5 });
    },
  },
  {
    id: 'LUN-2023-regular-2nd-month-15th',
    category: 'lunar_leap_month',
    input: {
      calendar: 'lunar',
      lunar: { year: 2023, month: 2, isLeapMonth: false, day: 15, hour: 12 },
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => {
      expect(ctx.lunarDate.isLeapMonth).toBe(false);
      expect(ctx.effectiveSolarDate).toMatchObject({ year: 2023, month: 3, day: 6 });
    },
  },
  {
    id: 'LUN-2020-leap-4th-month',
    category: 'lunar_leap_month',
    input: {
      calendar: 'lunar',
      lunar: { year: 2020, month: 4, isLeapMonth: true, day: 1, hour: 10 },
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    },
    assertFn: (ctx) => {
      expect(ctx.lunarDate.isLeapMonth).toBe(true);
      expect(ctx.lunarDate.lunarMonth).toBe(4);
    },
  },
  {
    id: 'LUN-2025-leap-6th-month-30th',
    category: 'lunar_leap_month',
    input: {
      calendar: 'lunar',
      lunar: { year: 2025, month: 6, isLeapMonth: true, day: 29, hour: 14 },
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    },
    assertFn: (ctx) => {
      expect(ctx.lunarDate.isLeapMonth).toBe(true);
      expect(ctx.lunarDate.lunarMonth).toBe(6);
    },
  },
  {
    id: 'LUN-1984-jiazi-leap-10th-month',
    category: 'lunar_leap_month',
    input: {
      calendar: 'lunar',
      lunar: { year: 1984, month: 10, isLeapMonth: true, day: 10, hour: 9 },
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => {
      expect(ctx.lunarDate.isLeapMonth).toBe(true);
      expect(ctx.pillars.year.ganzhiIndex).toBe(0); // Jia-Zi
    },
  },
  {
    id: 'LUN-2033-famous-sui-zhong-run-11th',
    category: 'lunar_leap_month',
    input: {
      calendar: 'lunar',
      lunar: { year: 2033, month: 11, isLeapMonth: true, day: 15, hour: 12 },
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => {
      expect(ctx.lunarDate.isLeapMonth).toBe(true);
      expect(ctx.lunarDate.lunarMonth).toBe(11);
    },
  },
  {
    id: 'LUN-2024-stagger-lichun-before-cny-lichun-mode',
    category: 'lunar_leap_month',
    input: {
      localIso: '2024-02-07T12:00:00', // After Lichun (Feb 4), Before CNY (Feb 10)!
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
      yearPillarBoundary: 'lichun_exact',
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.year.ganzhiIndex).toBe(40); // Jia-Chen (2024)
      expect(ctx.lunarDate.lunarYear).toBe(2023);
    },
  },
  {
    id: 'LUN-2024-stagger-lichun-before-cny-lunar-mode',
    category: 'lunar_leap_month',
    input: {
      localIso: '2024-02-07T12:00:00',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
      yearPillarBoundary: 'lunar_new_year',
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.year.ganzhiIndex).toBe(39); // Still Gui-Mao (2023) under Lunar New Year rule!
    },
  },
  {
    id: 'LUN-2025-stagger-cny-before-lichun-lichun-mode',
    category: 'lunar_leap_month',
    input: {
      localIso: '2025-01-31T12:00:00', // After CNY (Jan 29), Before Lichun (Feb 3)!
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
      yearPillarBoundary: 'lichun_exact',
    },
    assertFn: (ctx) => {
      expect(ctx.lunarDate.lunarYear).toBe(2025);
      expect(ctx.pillars.year.ganzhiIndex).toBe(40); // Still Jia-Chen until Lichun!
    },
  },
  {
    id: 'LUN-2025-stagger-cny-before-lichun-lunar-mode',
    category: 'lunar_leap_month',
    input: {
      localIso: '2025-01-31T12:00:00',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
      yearPillarBoundary: 'lunar_new_year',
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.year.ganzhiIndex).toBe(41); // Yi-Si under Lunar New Year rule!
    },
  },
];

// 10 Cross-Century 1900-2100 Calendar & Gregorian Leap Rule cases
const CROSS_CENTURY_CASES: GoldenExtremeCase[] = [
  {
    id: 'CEN-1900-non-leap-mar-01',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '1900-03-01T12:00:00',
      explicitUtcOffsetMinutes: 480,
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.pillars.year.ganzhiIndex).toBe(36), // Geng-Zi (1900)
  },
  {
    id: 'CEN-1901-jan-15',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '1901-01-15T08:00:00',
      explicitUtcOffsetMinutes: 480,
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.pillars.year.ganzhiIndex).toBe(36), // Before 1901 Lichun -> Geng-Zi
  },
  {
    id: 'CEN-1924-jiazi-cycle-start',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '1924-06-01T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    },
    assertFn: (ctx) => expect(ctx.pillars.year.ganzhiIndex).toBe(0), // Jia-Zi
  },
  {
    id: 'CEN-1949-oct-01-founding',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '1949-10-01T15:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9042,
      longitudeDeg: 116.4074,
    },
    assertFn: (ctx) => {
      expect(ctx.pillars.year.ganzhiIndex).toBe(25); // Ji-Chou
      expect(ctx.civilResolution.dstOffsetMinutes).toBe(0);
    },
  },
  {
    id: 'CEN-1999-dec-31-millennium-eve',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '1999-12-31T23:45:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
    },
    assertFn: (ctx) => expect(ctx.pillars.year.ganzhiIndex).toBe(15), // Ji-Mao
  },
  {
    id: 'CEN-2000-century-leap-feb-29',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '2000-02-29T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => {
      expect(ctx.effectiveSolarDate).toMatchObject({ year: 2000, month: 2, day: 29 });
      expect(ctx.pillars.year.ganzhiIndex).toBe(16); // Geng-Chen
    },
  },
  {
    id: 'CEN-2044-next-jiazi-year',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '2044-05-01T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.pillars.year.ganzhiIndex).toBe(0), // Jia-Zi
  },
  {
    id: 'CEN-2060-mid-century',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '2060-08-15T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.pillars.year.ganzhiIndex).toBe(16), // Geng-Chen
  },
  {
    id: 'CEN-2099-dec-22-dongzhi',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '2099-12-22T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.pillars.year.ganzhiIndex).toBe(55), // Ji-Wei
  },
  {
    id: 'CEN-2100-non-leap-mar-01',
    category: 'cross_century_1900_2100',
    input: {
      localIso: '2100-03-01T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9,
      longitudeDeg: 116.4,
    },
    assertFn: (ctx) => expect(ctx.pillars.year.ganzhiIndex).toBe(56), // Geng-Shen (2100)
  },
];

// 8 Polar Circle & High-Latitude Extreme Diurnal cases
const POLAR_CASES: GoldenExtremeCase[] = [
  {
    id: 'POL-tromso-midnight-sun',
    category: 'polar_high_latitude',
    input: {
      localIso: '2024-06-21T00:30:00',
      ianaTimeZone: 'Europe/Oslo',
      latitudeDeg: 69.6492,
      longitudeDeg: 18.9553,
    },
    assertFn: (ctx) => {
      expect(ctx.diurnal.polarStatus).toBe<PolarDayNightStatus>('polar_day');
      expect(ctx.diurnal.isDaytime).toBe(true);
    },
  },
  {
    id: 'POL-tromso-polar-night',
    category: 'polar_high_latitude',
    input: {
      localIso: '2024-12-21T12:00:00',
      ianaTimeZone: 'Europe/Oslo',
      latitudeDeg: 69.6492,
      longitudeDeg: 18.9553,
    },
    assertFn: (ctx) => {
      expect(ctx.diurnal.polarStatus).toBe<PolarDayNightStatus>('polar_night');
      expect(ctx.diurnal.isDaytime).toBe(false);
    },
  },
  {
    id: 'POL-tromso-equinox-normal',
    category: 'polar_high_latitude',
    input: {
      localIso: '2024-03-20T12:00:00',
      ianaTimeZone: 'Europe/Oslo',
      latitudeDeg: 69.6492,
      longitudeDeg: 18.9553,
    },
    assertFn: (ctx) => {
      expect(ctx.diurnal.polarStatus).toBe<PolarDayNightStatus>('normal');
      expect(ctx.diurnal.isDaytime).toBe(true);
    },
  },
  {
    id: 'POL-svalbard-78N-summer',
    category: 'polar_high_latitude',
    input: {
      localIso: '2024-05-15T02:00:00',
      ianaTimeZone: 'Arctic/Longyearbyen',
      latitudeDeg: 78.2232,
      longitudeDeg: 15.6267,
    },
    assertFn: (ctx) => {
      expect(ctx.diurnal.polarStatus).toBe('polar_day');
      expect(ctx.diurnal.isDaytime).toBe(true);
    },
  },
  {
    id: 'POL-svalbard-78N-winter',
    category: 'polar_high_latitude',
    input: {
      localIso: '2024-11-20T12:00:00',
      ianaTimeZone: 'Arctic/Longyearbyen',
      latitudeDeg: 78.2232,
      longitudeDeg: 15.6267,
    },
    assertFn: (ctx) => {
      expect(ctx.diurnal.polarStatus).toBe('polar_night');
      expect(ctx.diurnal.isDaytime).toBe(false);
    },
  },
  {
    id: 'POL-utqiagvik-alaska-71N-july',
    category: 'polar_high_latitude',
    input: {
      localIso: '2024-07-04T23:00:00',
      ianaTimeZone: 'America/Anchorage',
      latitudeDeg: 71.2906,
      longitudeDeg: -156.7886,
    },
    assertFn: (ctx) => expect(ctx.diurnal.polarStatus).toBe('polar_day'),
  },
  {
    id: 'POL-mcmurdo-antarctica-dec-polar-day',
    category: 'polar_high_latitude',
    input: {
      localIso: '2024-12-21T01:00:00',
      ianaTimeZone: 'Pacific/Auckland',
      latitudeDeg: -77.8419,
      longitudeDeg: 166.6863,
    },
    assertFn: (ctx) => {
      expect(ctx.diurnal.polarStatus).toBe('polar_day');
      expect(ctx.diurnal.isDaytime).toBe(true);
    },
  },
  {
    id: 'POL-mcmurdo-antarctica-jun-polar-night',
    category: 'polar_high_latitude',
    input: {
      localIso: '2024-06-21T12:00:00',
      ianaTimeZone: 'Pacific/Auckland',
      latitudeDeg: -77.8419,
      longitudeDeg: 166.6863,
    },
    assertFn: (ctx) => {
      expect(ctx.diurnal.polarStatus).toBe('polar_night');
      expect(ctx.diurnal.isDaytime).toBe(false);
    },
  },
];

// 8 Southern Hemisphere DST, Extreme Longitudes & Unknown/Interval Precision cases
const SOUTHERN_AND_EXTREME_CASES: GoldenExtremeCase[] = [
  {
    id: 'SH-sydney-jan-summer-dst',
    category: 'southern_hemisphere_and_extremes',
    input: {
      localIso: '2024-01-15T14:00:00',
      ianaTimeZone: 'Australia/Sydney',
      latitudeDeg: -33.8688,
      longitudeDeg: 151.2093,
    },
    assertFn: (ctx) => {
      expect(ctx.civilResolution.totalOffsetMinutes).toBe(660); // AEDT UTC+11
      expect(ctx.civilResolution.dstOffsetMinutes).toBe(60);
    },
  },
  {
    id: 'SH-sydney-jul-winter-std',
    category: 'southern_hemisphere_and_extremes',
    input: {
      localIso: '2024-07-15T14:00:00',
      ianaTimeZone: 'Australia/Sydney',
      latitudeDeg: -33.8688,
      longitudeDeg: 151.2093,
    },
    assertFn: (ctx) => {
      expect(ctx.civilResolution.totalOffsetMinutes).toBe(600); // AEST UTC+10
      expect(ctx.civilResolution.dstOffsetMinutes).toBe(0);
    },
  },
  {
    id: 'SH-auckland-nzdt-utc13',
    category: 'southern_hemisphere_and_extremes',
    input: {
      localIso: '2024-02-10T09:00:00',
      ianaTimeZone: 'Pacific/Auckland',
      latitudeDeg: -36.8485,
      longitudeDeg: 174.7633,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.totalOffsetMinutes).toBe(780), // UTC+13
  },
  {
    id: 'SH-santiago-chile-southern',
    category: 'southern_hemisphere_and_extremes',
    input: {
      localIso: '2024-06-21T12:00:00',
      ianaTimeZone: 'America/Santiago',
      latitudeDeg: -33.4489,
      longitudeDeg: -70.6693,
    },
    assertFn: (ctx) => expect(ctx.diurnal.isDaytime).toBe(true),
  },
  {
    id: 'SH-buenos-aires-no-dst',
    category: 'southern_hemisphere_and_extremes',
    input: {
      localIso: '2024-11-05T20:30:00',
      ianaTimeZone: 'America/Argentina/Buenos_Aires',
      latitudeDeg: -34.6037,
      longitudeDeg: -58.3816,
    },
    assertFn: (ctx) => expect(ctx.civilResolution.totalOffsetMinutes).toBe(-180),
  },
  {
    id: 'EXT-kashgar-76E-nearly-3h-solar-lag',
    category: 'southern_hemisphere_and_extremes',
    input: {
      localIso: '2024-06-15T09:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.4704,
      longitudeDeg: 75.9898,
    },
    assertFn: (ctx) => {
      // 09:00 Beijing Time at 75.99E is ~06:04 True Solar Time (Mao hour 3, not Si hour 5!)
      expect(ctx.pillars.hour?.branchIndex).toBe(3);
    },
  },
  {
    id: 'EXT-unknown-hour-13-candidates',
    category: 'southern_hemisphere_and_extremes',
    input: {
      localIso: '2024-05-20T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
      timePrecision: 'unknown_hour',
    },
    assertFn: (ctx) => {
      expect(ctx.hourKnown).toBe(false);
      expect(ctx.pillars.hour).toBeNull();
      expect(ctx.candidateHourSlices).toHaveLength(13);
      expect(ctx.timeConfidence).toBe('heuristic');
    },
  },
  {
    id: 'EXT-interval-uncertainty-mode',
    category: 'southern_hemisphere_and_extremes',
    input: {
      localIso: '2024-05-20T01:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.23,
      longitudeDeg: 121.47,
      timePrecision: 'interval',
      intervalHalfWidthMinutes: 90,
    },
    assertFn: (ctx) => {
      expect(ctx.candidateHourSlices.length).toBeGreaterThanOrEqual(2);
      expect(ctx.timeConfidence).toBe('heuristic');
    },
  },
];

const ALL_GOLDEN_CASES: readonly GoldenExtremeCase[] = [
  ...LICHUN_CASES,
  ...ZI_HOUR_CASES,
  ...CHINA_DST_CASES,
  ...LUNAR_LEAP_CASES,
  ...CROSS_CENTURY_CASES,
  ...POLAR_CASES,
  ...SOUTHERN_AND_EXTREME_CASES,
];

describe('Phase 0 Extreme Boundary Golden Suite (>= 60 Canonical Cases)', () => {
  it('contains at least 60 distinct extreme boundary golden test cases across all 7 categories', () => {
    expect(ALL_GOLDEN_CASES.length).toBeGreaterThanOrEqual(60);
    const ids = new Set(ALL_GOLDEN_CASES.map((c) => c.id));
    expect(ids.size).toBe(ALL_GOLDEN_CASES.length);
  });

  it.each(ALL_GOLDEN_CASES)(
    'passes golden assertions & L5 DAG invariants for [$category] $id',
    (tc) => {
      const ctx = resolveCanonicalTimeContext(tc.input);
      tc.assertFn(ctx);

      const graph = executeDestinyDag({ time: ctx, mode: 'full' });
      const inv = runInvariantChecks(graph);
      expect(inv.passed).toBe(true);
    },
  );
});

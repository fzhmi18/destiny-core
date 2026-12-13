import { describe, expect, it } from 'vitest';
import {
  alignTemporalSlices,
  computeSolarEclipticLongitudeDeg,
  computeEquationOfTimeSeconds,
  createSeededRng,
  deriveHourStemFromDayStem,
  deriveMonthStemFromYearStem,
  DoubleTimeCorrectionError,
  evaluateZiHourPolicy,
  findExactLichunUtcMs,
  findSolarTermInYearUtcMs,
  ganzhiFromStemBranch,
  guardNoSecondarySolarCorrection,
  isCanonicalTimeContext,
  pillarFromGanzhiIndex,
  resolveCanonicalTimeContext,
  resolveSolarTermContext,
  reverseBaziToSolarRanges,
  SOLAR_TERMS_24,
} from 'destiny-core/kernel';

describe('L0 Kernel Spatiotemporal & Astronomical Invariants', () => {
  it.each([
    ['2024-02-11', -900, -800, 1],
    ['2024-11-03', 940, 1020, 2],
  ] as const)(
    'anchors apparent-minus-mean EoT at %s and a 03:02 hour boundary',
    (date, min, max, hourBranch) => {
      const seconds = computeEquationOfTimeSeconds(Date.parse(`${date}T12:00:00Z`));
      expect(seconds).toBeGreaterThanOrEqual(min);
      expect(seconds).toBeLessThanOrEqual(max);
      // Central meridian, fixed offset, no DST: only EoT moves 03:02 across 03:00.
      const ctx = resolveCanonicalTimeContext({
        localIso: `${date}T03:02:00`,
        explicitUtcOffsetMinutes: 480,
        latitudeDeg: 30,
        longitudeDeg: 120,
        useTrueSolarTime: true,
      });
      expect(ctx.pillars.hour?.branchIndex).toBe(hourBranch);
      const flippedSeconds = 3 * 3600 + 120 - ctx.trueSolarAudit.equationOfTimeSeconds;
      expect(Math.floor((flippedSeconds + 3600) / 7200) % 12).not.toBe(hourBranch);
    },
  );

  it('verifies Lichun, Xiazhi, and Dongzhi exact solar longitudes to sub-second precision', () => {
    for (const year of [1905, 1949, 1984, 2000, 2024, 2044, 2099]) {
      const lichunMs = findExactLichunUtcMs(year);
      const xiazhiMs = findSolarTermInYearUtcMs(year, 'xiazhi');
      const dongzhiMs = findSolarTermInYearUtcMs(year, 'dongzhi');

      expect(computeSolarEclipticLongitudeDeg(lichunMs)).toBeCloseTo(315, 3);
      expect(computeSolarEclipticLongitudeDeg(xiazhiMs)).toBeCloseTo(90, 3);
      expect(computeSolarEclipticLongitudeDeg(dongzhiMs)).toBeCloseTo(270, 3);

      const beforeLichun = resolveSolarTermContext(lichunMs - 1000);
      const afterLichun = resolveSolarTermContext(lichunMs + 1000);
      expect(beforeLichun.currentTerm.code).toBe('dahan');
      expect(beforeLichun.currentMonthJie.monthBranchIndex).toBe(1); // Chou
      expect(afterLichun.currentTerm.code).toBe('lichun');
      expect(afterLichun.currentMonthJie.monthBranchIndex).toBe(2); // Yin
    }
  });

  it('switches Month Pillar strictly at all 12 Jie and never at the 12 Zhongqi (while Yuejiang switches at Zhongqi)', () => {
    const jieTerms = SOLAR_TERMS_24.filter((t) => t.isJie);
    const qiTerms = SOLAR_TERMS_24.filter((t) => !t.isJie);
    expect(jieTerms).toHaveLength(12);
    expect(qiTerms).toHaveLength(12);

    for (const jie of jieTerms) {
      const jieUtc = findSolarTermInYearUtcMs(2024, jie.code);
      const before = resolveSolarTermContext(jieUtc - 2000);
      const after = resolveSolarTermContext(jieUtc + 2000);

      expect(after.currentMonthJie.code).toBe(jie.code);
      expect(after.currentMonthJie.monthBranchIndex).toBe(jie.monthBranchIndex);
      expect(before.currentMonthJie.monthBranchIndex).toBe((jie.monthBranchIndex + 11) % 12);
      expect(after.daysSinceMonthJie).toBeGreaterThanOrEqual(0);
      expect(after.daysSinceMonthJie).toBeLessThan(0.001);
    }

    for (const qi of qiTerms) {
      const qiUtc = findSolarTermInYearUtcMs(2024, qi.code);
      const before = resolveSolarTermContext(qiUtc - 2000);
      const after = resolveSolarTermContext(qiUtc + 2000);

      // Month branch MUST remain identical across Zhongqi
      expect(after.currentMonthJie.monthBranchIndex).toBe(before.currentMonthJie.monthBranchIndex);
      // Da Liu Ren Yuejiang MUST decrement by 1 branch across Zhongqi (retrograde zodiacal general)
      expect(after.yuejiangBranchIndex).toBe((before.yuejiangBranchIndex + 11) % 12);
    }
  });

  it('satisfies Five-Tiger Dun (120 pairs) and Five-Rat Dun (120 pairs) algebraic identities', () => {
    // Jia/Ji -> Bing-Yin(2); Yi/Geng -> Wu-Yin(4); Bing/Xin -> Geng-Yin(6); Ding/Ren -> Ren-Yin(8); Wu/Gui -> Jia-Yin(0)
    const expectedYinStems = [2, 4, 6, 8, 0];
    for (let yearStem = 0; yearStem < 10; yearStem += 1) {
      expect(deriveMonthStemFromYearStem(yearStem, 2)).toBe(expectedYinStems[yearStem % 5]);
      for (let step = 0; step < 12; step += 1) {
        const mb = (2 + step) % 12;
        const ms = deriveMonthStemFromYearStem(yearStem, mb);
        expect(ms % 2).toBe(mb % 2);
        expect(() => ganzhiFromStemBranch(ms, mb)).not.toThrow();
      }
    }

    // Jia/Ji -> Jia-Zi(0); Yi/Geng -> Bing-Zi(2); Bing/Xin -> Wu-Zi(4); Ding/Ren -> Geng-Zi(6); Wu/Gui -> Ren-Zi(8)
    const expectedZiStems = [0, 2, 4, 6, 8];
    for (let dayStem = 0; dayStem < 10; dayStem += 1) {
      expect(deriveHourStemFromDayStem(dayStem, 0)).toBe(expectedZiStems[dayStem % 5]);
      for (let hb = 0; hb < 12; hb += 1) {
        const hs = deriveHourStemFromDayStem(dayStem, hb);
        expect(hs % 2).toBe(hb % 2);
        const p = ganzhiFromStemBranch(hs, hb);
        expect(pillarFromGanzhiIndex(p.ganzhiIndex)).toEqual(p);
      }
    }

    // Early/Late Zi aliases
    expect(evaluateZiHourPolicy(84000, 'same_day_split')).toMatchObject({
      dayPillarDateOffsetDays: 0,
      hourStemDateOffsetDays: 1,
      isLateZiWindow: true,
    });
    expect(evaluateZiHourPolicy(84000, 'next_day')).toMatchObject({
      dayPillarDateOffsetDays: 1,
      hourStemDateOffsetDays: 1,
      isLateZiWindow: true,
    });
  });

  it('determines exact sunrise/sunset diurnal transitions across Northern & Southern hemispheres', () => {
    const locations = [
      {
        name: 'Beijing',
        lat: 39.9042,
        lon: 116.4074,
        iso: '2024-03-20T12:00:00',
        tz: 'Asia/Shanghai',
      },
      {
        name: 'Sydney',
        lat: -33.8688,
        lon: 151.2093,
        iso: '2024-01-15T12:00:00',
        tz: 'Australia/Sydney',
      },
      {
        name: 'Chengdu',
        lat: 30.5728,
        lon: 104.0668,
        iso: '2024-06-21T12:00:00',
        tz: 'Asia/Shanghai',
      },
    ];

    for (const loc of locations) {
      const noonCtx = resolveCanonicalTimeContext({
        localIso: loc.iso,
        ianaTimeZone: loc.tz,
        latitudeDeg: loc.lat,
        longitudeDeg: loc.lon,
      });
      expect(noonCtx.diurnal.polarStatus).toBe('normal');
      expect(noonCtx.diurnal.isDaytime).toBe(true);
      expect(noonCtx.diurnal.sunriseUtcMs).not.toBeNull();
      expect(noonCtx.diurnal.sunsetUtcMs).not.toBeNull();

      const riseMs = noonCtx.diurnal.sunriseUtcMs as number;
      const setMs = noonCtx.diurnal.sunsetUtcMs as number;

      const preRise = resolveCanonicalTimeContext({
        localIso: new Date(riseMs - 15000).toISOString().slice(0, 19),
        explicitUtcOffsetMinutes: 0,
        latitudeDeg: loc.lat,
        longitudeDeg: loc.lon,
      });
      const postRise = resolveCanonicalTimeContext({
        localIso: new Date(riseMs + 15000).toISOString().slice(0, 19),
        explicitUtcOffsetMinutes: 0,
        latitudeDeg: loc.lat,
        longitudeDeg: loc.lon,
      });
      const preSet = resolveCanonicalTimeContext({
        localIso: new Date(setMs - 15000).toISOString().slice(0, 19),
        explicitUtcOffsetMinutes: 0,
        latitudeDeg: loc.lat,
        longitudeDeg: loc.lon,
      });
      const postSet = resolveCanonicalTimeContext({
        localIso: new Date(setMs + 15000).toISOString().slice(0, 19),
        explicitUtcOffsetMinutes: 0,
        latitudeDeg: loc.lat,
        longitudeDeg: loc.lon,
      });

      expect(preRise.diurnal.isDaytime).toBe(false);
      expect(postRise.diurnal.isDaytime).toBe(true);
      expect(preSet.diurnal.isDaytime).toBe(true);
      expect(postSet.diurnal.isDaytime).toBe(false);
    }
  });

  it('enforces immutable True Solar Time lock and blocks any secondary correction', () => {
    const ctx = resolveCanonicalTimeContext({
      localIso: '1988-07-15T14:30:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 30.5728,
      longitudeDeg: 104.0668,
    });

    expect(isCanonicalTimeContext(ctx)).toBe(true);
    expect(Object.isFrozen(ctx)).toBe(true);
    expect(ctx.trueSolarAudit.applied).toBe(true);
    expect(ctx.trueSolarAudit.immutableLock).toBe(true);
    expect(ctx.civilResolution.dstOffsetMinutes).toBe(60);

    // Exact additive decomposition identity
    const sumShift =
      ctx.trueSolarAudit.dstCorrectionSeconds +
      ctx.trueSolarAudit.longitudeCorrectionSeconds +
      ctx.trueSolarAudit.equationOfTimeSeconds;
    expect(ctx.trueSolarAudit.totalShiftFromWallClockSeconds).toBeCloseTo(sumShift, 6);
    expect(guardNoSecondarySolarCorrection(ctx)).toBe(ctx);

    // Passing resolved ctx again or pre-corrected input must throw DoubleTimeCorrectionError
    expect(() =>
      resolveCanonicalTimeContext(
        ctx as unknown as Parameters<typeof resolveCanonicalTimeContext>[0],
      ),
    ).toThrow(DoubleTimeCorrectionError);

    expect(() =>
      resolveCanonicalTimeContext({
        localIso: '1988-07-15T12:20:00',
        latitudeDeg: 30.5728,
        longitudeDeg: 104.0668,
        useTrueSolarTime: true,
        alreadyTrueSolarCorrected: true,
      }),
    ).toThrow(DoubleTimeCorrectionError);
  });

  it('aligns Jieqi, Lunar New Year, and Gregorian annual slices and flags Spring-Lichun stagger', () => {
    const alignment2024 = alignTemporalSlices([
      { sliceId: 'bazi-2024', systemId: 'bazi', basis: 'jieqi', targetYear: 2024 },
      { sliceId: 'ziwei-2024', systemId: 'ziwei', basis: 'lunar_new_year', targetYear: 2024 },
      { sliceId: 'astro-2024', systemId: 'astrology', basis: 'gregorian', targetYear: 2024 },
    ]);

    expect(alignment2024.globalOverlapRatio).toBeGreaterThan(0.8);
    expect(alignment2024.globalOverlapRatio).toBeLessThan(0.95);
    expect(alignment2024.pairwiseOverlaps).toHaveLength(3);
    expect(alignment2024.springLichunDiscrepancy?.hasStaggerAlert).toBe(true);
    // 2024 Lichun (Feb 4) occurred BEFORE 2024 Lunar New Year (Feb 10)
    expect(alignment2024.springLichunDiscrepancy?.order).toBe('lichun_before_lunar_new_year');

    const alignment2025 = alignTemporalSlices([
      { sliceId: 'bazi-2025', systemId: 'bazi', basis: 'jieqi', targetYear: 2025 },
      { sliceId: 'ziwei-2025', systemId: 'ziwei', basis: 'lunar_new_year', targetYear: 2025 },
    ]);
    // 2025 Lunar New Year (Jan 29) occurred BEFORE 2025 Lichun (Feb 3)
    expect(alignment2025.springLichunDiscrepancy?.order).toBe('lunar_new_year_before_lichun');
  });

  it('round-trips Four Pillars via reverseBaziToSolarRanges and replays SeededRng identically', () => {
    const sampleCtx = resolveCanonicalTimeContext({
      localIso: '2024-05-18T10:15:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.2304,
      longitudeDeg: 121.4737,
    });

    const ranges = reverseBaziToSolarRanges(
      {
        yearGanzhiIndex: sampleCtx.pillars.year.ganzhiIndex,
        monthGanzhiIndex: sampleCtx.pillars.month.ganzhiIndex,
        dayGanzhiIndex: sampleCtx.pillars.day.ganzhiIndex,
        hourGanzhiIndex: (sampleCtx.pillars.hour as { ganzhiIndex: number }).ganzhiIndex,
      },
      {
        startYear: 2020,
        endYear: 2030,
        longitudeDeg: 121.4737,
        useTrueSolarTime: true,
      },
    );

    expect(ranges.length).toBeGreaterThanOrEqual(1);
    const containing = ranges.find(
      (r) => sampleCtx.utcEpochMs >= r.startUtcMs && sampleCtx.utcEpochMs <= r.endUtcMs,
    );
    expect(containing).toBeDefined();

    // Impossible Five-Tiger Dun combination must return []
    expect(
      reverseBaziToSolarRanges(
        { yearGanzhiIndex: 0, monthGanzhiIndex: 0, dayGanzhiIndex: 0, hourGanzhiIndex: 0 },
        { startYear: 1980, endYear: 2040 },
      ),
    ).toEqual([]);

    // SeededRng deterministic replay & fork isolation + edge branches
    const rngA = createSeededRng('phase0-seed-alpha');
    const rngB = createSeededRng('phase0-seed-alpha');
    expect(rngA.seedFingerprint).toBe(rngB.seedFingerprint);
    expect(rngA.nextUint32()).toBe(rngB.nextUint32());
    const fVal = rngA.nextFloat();
    expect(fVal).toBeGreaterThanOrEqual(0);
    expect(fVal).toBeLessThan(1);
    expect(fVal).toBe(rngB.nextFloat());
    expect(rngA.nextInt(7, 7)).toBe(7);
    expect(() => rngA.nextInt(1.5, 5)).toThrow(RangeError);
    expect(() => rngA.nextInt(10, 5)).toThrow(RangeError);
    const deck = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(rngA.shuffle(deck)).toEqual(rngB.shuffle(deck));
    expect(rngA.fork('tarot').nextInt(1, 78)).toBe(rngB.fork('tarot').nextInt(1, 78));

    // Reverse Bazi on Zi hour (branch 0) & Chou month (branch 1) across Zi policies
    const ziSample = resolveCanonicalTimeContext({
      localIso: '2024-01-15T23:30:00', // Chou month, Late Zi
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
      ziHourMode: 'split_early_late_23',
    });
    const ziRangesSplit = reverseBaziToSolarRanges(
      {
        yearGanzhiIndex: ziSample.pillars.year.ganzhiIndex,
        monthGanzhiIndex: ziSample.pillars.month.ganzhiIndex,
        dayGanzhiIndex: ziSample.pillars.day.ganzhiIndex,
        hourGanzhiIndex: (ziSample.pillars.hour as { ganzhiIndex: number }).ganzhiIndex,
      },
      {
        startYear: 2022,
        endYear: 2025,
        useTrueSolarTime: false,
        ziHourMode: 'split_early_late_23',
      },
    );
    expect(ziRangesSplit.some((r) => r.isLateZiWindow)).toBe(true);

    const earlyZiSample = resolveCanonicalTimeContext({
      localIso: '2024-12-15T00:30:00', // Zi month (Daxue..Xiaohan), Early Zi
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      useTrueSolarTime: false,
      ziHourMode: 'roll_day_at_23',
    });
    const ziRangesRoll23 = reverseBaziToSolarRanges(
      {
        yearGanzhiIndex: earlyZiSample.pillars.year.ganzhiIndex,
        monthGanzhiIndex: earlyZiSample.pillars.month.ganzhiIndex,
        dayGanzhiIndex: earlyZiSample.pillars.day.ganzhiIndex,
        hourGanzhiIndex: (earlyZiSample.pillars.hour as { ganzhiIndex: number }).ganzhiIndex,
      },
      { startYear: 2023, endYear: 2025, useTrueSolarTime: false, ziHourMode: 'roll_day_at_23' },
    );
    expect(ziRangesRoll23.length).toBeGreaterThanOrEqual(1);

    // Shichen precision (solar & lunar), global US IANA DST spring gap & autumn fold, and validation guards
    const shichenSolar = resolveCanonicalTimeContext({
      localIso: '2024-05-10T00:00:00',
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      timePrecision: 'shichen',
      knownHourBranchIndex: 6, // Wu hour
    });
    expect(shichenSolar.timeConfidence).toBe('derived');
    expect(shichenSolar.pillars.hour?.branchIndex).toBe(6);

    const shichenLunar = resolveCanonicalTimeContext({
      calendar: 'lunar',
      lunar: { year: 2024, month: 4, day: 8 },
      latitudeDeg: 31.23,
      longitudeDeg: 120,
      timePrecision: 'shichen',
      knownHourBranchIndex: 0,
      isLateZi: true,
    });
    expect(shichenLunar.timeConfidence).toBe('derived');

    const nyGap = resolveCanonicalTimeContext({
      localIso: '2024-03-10T02:30:00',
      ianaTimeZone: 'America/New_York',
      latitudeDeg: 40.7128,
      longitudeDeg: -74.006,
    });
    expect(nyGap.civilResolution.wasInSpringGap).toBe(true);

    const nyFoldEarly = resolveCanonicalTimeContext({
      localIso: '2024-11-03T01:30:00',
      ianaTimeZone: 'America/New_York',
      disambiguateFold: 'earlier',
      latitudeDeg: 40.7128,
      longitudeDeg: -74.006,
    });
    const nyFoldLate = resolveCanonicalTimeContext({
      localIso: '2024-11-03T01:30:00',
      ianaTimeZone: 'America/New_York',
      disambiguateFold: 'later',
      latitudeDeg: 40.7128,
      longitudeDeg: -74.006,
    });
    expect(nyFoldEarly.civilResolution.wasInAutumnFold).toBe(true);
    expect(nyFoldLate.utcEpochMs - nyFoldEarly.utcEpochMs).toBe(3600000);

    expect(() =>
      resolveCanonicalTimeContext({ localIso: 'bad-iso', latitudeDeg: 30, longitudeDeg: 120 }),
    ).toThrow(RangeError);
    expect(() =>
      resolveCanonicalTimeContext({
        localIso: '2024-01-01T12:00:00',
        latitudeDeg: 95,
        longitudeDeg: 120,
      }),
    ).toThrow(RangeError);
    expect(() =>
      resolveCanonicalTimeContext({
        localIso: '2024-01-01T12:00:00',
        latitudeDeg: 30,
        longitudeDeg: 195,
      }),
    ).toThrow(RangeError);
  });
});

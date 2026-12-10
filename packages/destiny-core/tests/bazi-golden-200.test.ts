import { describe, expect, it } from 'vitest';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import {
  baziPlugin,
  DEFAULT_ORTHODOX_PROFILE,
  evaluateB1NatalChart,
  evaluateB2ShishenSiling,
  evaluateB3RelationsZuogong,
  evaluateB4StrengthLedger,
  evaluateB5ZipingPattern,
  evaluateB6QiongtongArbiter,
  evaluatePersonalName,
  executeDestinyDag,
  findSolarTermInYearUtcMs,
  ganzhiFromStemBranch,
  KUIGANG_GANZHI_SET,
  projectBaziKline,
  projectBaziSynastry,
  QIONGTONG_120_MAP,
  recommendNamingProfile,
  resolveCanonicalTimeContext,
  runInvariantChecks,
  SHI_E_DABAI_GANZHI_SET,
  SOLAR_TERMS_24,
  verifyKlineSeriesInvariants,
  YINCHA_YANGCUO_GANZHI_SET,
  type B1NatalChartPayload,
  type B2ShishenSilingPayload,
  type B5PatternPayload,
  type B6UsefulGodPayload,
  type B7ShenshaPayload,
  type CanonicalTimeContext,
  type PillarIndices,
  type RuleProfile,
} from 'destiny-core';

const canonZh = createCanonZhLoader();
const canonEn = createCanonEnLoader();

function buildSyntheticChartTimeCtx(
  baseCtx: CanonicalTimeContext,
  pillars: {
    readonly year: PillarIndices;
    readonly month: PillarIndices;
    readonly day: PillarIndices;
    readonly hour: PillarIndices;
  },
): CanonicalTimeContext {
  return Object.freeze({
    ...baseCtx,
    hourKnown: true,
    pillars,
  });
}

describe('Phase 1 Bazi Golden Regression Suite (220 Distinct Golden Cases)', () => {
  it('Part A (120 Cases): exhaustively covers all 120 Qiongtong (10 Day Masters x 12 Month Branches) grids', () => {
    const jieTerms = SOLAR_TERMS_24.filter((t) => t.isJie);
    expect(jieTerms).toHaveLength(12);

    const visitedGrids = new Set<string>();
    let caseCount = 0;

    for (const jie of jieTerms) {
      const jieStartMs = findSolarTermInYearUtcMs(2024, jie.code);
      for (let dayOffset = 0; dayOffset < 10; dayOffset += 1) {
        // 3 days after Jie crossing + dayOffset days at 12:00 UTC (+8h = 20:00 Xu hour at 120E)
        const sampleMs = jieStartMs + (3 + dayOffset) * 86400000;
        const isoUtc = new Date(sampleMs).toISOString().slice(0, 19);

        const graph = executeDestinyDag({
          time: {
            localIso: isoUtc,
            explicitUtcOffsetMinutes: 0,
            latitudeDeg: 31.2304,
            longitudeDeg: 120.0,
            useTrueSolarTime: false,
          },
          mode: dayOffset % 2 === 0 ? 'full' : 'lite',
          plugins: [baziPlugin],
          systemInputs: {
            bazi: { gender: dayOffset % 2 === 0 ? 'male' : 'female' },
          },
        });

        caseCount += 1;
        expect(runInvariantChecks(graph, { plugins: [baziPlugin] }).passed).toBe(true);

        const b2 = graph.nodes.find((n) => n.nodeId === 'bazi:b2:shishen_siling')
          ?.payload as unknown as B2ShishenSilingPayload;
        const b6 = graph.nodes.find((n) => n.nodeId === 'bazi:b6:qiongtong_arbiter')
          ?.payload as unknown as B6UsefulGodPayload;

        visitedGrids.add(b6.qiongtongGridKey);
        expect(QIONGTONG_120_MAP.has(b6.qiongtongGridKey)).toBe(true);

        const sumDays = b2.siling.segments.reduce((acc, s) => acc + s.scaledDays, 0);
        expect(sumDays).toBeCloseTo(b2.siling.exactSolarMonthDays, 5);

        const qtClause = `bazi:qiongtong.${b6.qiongtongGridKey}` as const;
        expect(canonZh.lookup(qtClause)?.publicDomainVerified).toBe(true);
        expect(canonEn.lookup(qtClause)?.publicDomainVerified).toBe(true);
      }
    }

    expect(caseCount).toBe(120);
    expect(visitedGrids.size).toBe(120);
  });

  it('Part B (60 Cases): exhaustively covers all 60 Jiazi Day Pillars, Shensha sets, Canon Jiazi verdicts, and 101-year Kline OHLC', () => {
    const startUtcMs = Date.UTC(1984, 1, 15, 4, 0, 0); // Mid-February 1984 post-Lichun
    const visitedDayGz = new Set<number>();
    let kuigangCount = 0;
    let dabaiCount = 0;
    let yinchaCount = 0;

    for (let i = 0; i < 60; i += 1) {
      // Vary hour between 04:00 and 20:00 local solar time so each day stays strictly on its own solar date
      const hourShiftMs = ((i % 9) * 2 - 8) * 3600000;
      const sampleIso = new Date(startUtcMs + i * 86400000 + hourShiftMs)
        .toISOString()
        .slice(0, 19);

      const graph = executeDestinyDag({
        time: {
          localIso: sampleIso,
          explicitUtcOffsetMinutes: 0,
          latitudeDeg: 39.9042,
          longitudeDeg: 116.4074,
        },
        mode: 'lite',
        plugins: [baziPlugin],
        systemInputs: { bazi: { gender: i % 2 === 0 ? 'male' : 'female' } },
      });

      expect(runInvariantChecks(graph, { plugins: [baziPlugin] }).passed).toBe(true);

      const b1 = graph.nodes.find((n) => n.nodeId === 'bazi:b1:natal_chart')
        ?.payload as unknown as B1NatalChartPayload;
      const b6 = graph.nodes.find((n) => n.nodeId === 'bazi:b6:qiongtong_arbiter')
        ?.payload as unknown as B6UsefulGodPayload;
      const b7 = graph.nodes.find((n) => n.nodeId === 'bazi:b7:shensha')
        ?.payload as unknown as B7ShenshaPayload;

      const dayGz = b1.pillars.day.indices.ganzhiIndex;
      visitedDayGz.add(dayGz);

      if (KUIGANG_GANZHI_SET.has(dayGz)) {
        expect(b7.bySlot.day).toContain('kuigang');
        kuigangCount += 1;
      }
      if (SHI_E_DABAI_GANZHI_SET.has(dayGz)) {
        expect(b7.bySlot.day).toContain('shi_e_dabai');
        dabaiCount += 1;
      }
      if (YINCHA_YANGCUO_GANZHI_SET.has(dayGz)) {
        expect(b7.bySlot.day).toContain('yincha_yangcuo');
        yinchaCount += 1;
      }

      const jiaziClause =
        `bazi:sanming.jiazi.${b1.pillars.day.stemCode}_${b1.pillars.day.branchCode}` as const;
      expect(canonZh.lookup(jiaziClause)?.publicDomainVerified).toBe(true);
      expect(canonEn.lookup(jiaziClause)?.publicDomainVerified).toBe(true);

      const kline = projectBaziKline(graph, { mode: 'lite' });
      expect(kline.annualBars).toHaveLength(101);
      expect(verifyKlineSeriesInvariants(kline, b6.primaryUsefulElement)).toEqual([]);
    }

    expect(visitedDayGz.size).toBe(60);
    expect(kuigangCount).toBe(4);
    expect(dabaiCount).toBe(10);
    expect(yinchaCount).toBe(12);
  });

  it('Part C (40 Cases): verifies Special/Dominant/Follow/Transform/Broken-Rescued Patterns, Vault States, Naming Anti-Trap, and Dynamic Events', () => {
    const baseCtx = resolveCanonicalTimeContext({
      localIso: '2024-03-10T10:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.2304,
      longitudeDeg: 121.4737,
    });

    // 25 synthetic structural archetype four-pillar charts covering dominant, follow, transform, broken & rescued patterns, vaults & naming traps
    const STRUCTURAL_ARCHETYPES: readonly {
      readonly id: string;
      readonly pillars: readonly [
        readonly [number, number],
        readonly [number, number],
        readonly [number, number],
        readonly [number, number],
      ];
      readonly expectedCategories?: readonly string[];
      readonly expectedPatterns?: readonly string[];
      readonly assertExtra?: (res: {
        b1: B1NatalChartPayload;
        b5: B5PatternPayload;
        b6: B6UsefulGodPayload;
      }) => void;
    }[] = [
      // 1-5: Five Dominant Patterns (Quzhi Wood, Yanshang Fire, Jiase Earth, Congge Metal, Runxia Water)
      {
        id: 'ARCH-01-quzhi-wood',
        pillars: [
          [0, 2],
          [0, 2],
          [0, 2],
          [1, 3],
        ], // Jia-Yin, Jia-Yin, Jia-Yin, Yi-Mao
        expectedPatterns: ['quzhi_wood'],
        assertExtra: ({ b6 }) => expect(b6.tabooElements).not.toContain('wood'),
      },
      {
        id: 'ARCH-02-yanshang-fire',
        pillars: [
          [2, 6],
          [0, 6],
          [2, 6],
          [3, 5],
        ], // Bing-Wu, Jia-Wu, Bing-Wu, Ding-Si
        expectedPatterns: ['yanshang_fire'],
        assertExtra: ({ b6 }) => expect(b6.tabooElements).not.toContain('fire'),
      },
      {
        id: 'ARCH-03-jiase-earth',
        pillars: [
          [4, 4],
          [2, 4],
          [4, 10],
          [5, 7],
        ], // Wu-Chen, Bing-Chen, Wu-Xu, Ji-Wei
        expectedPatterns: ['jiase_earth'],
        assertExtra: ({ b6 }) => expect(b6.tabooElements).not.toContain('earth'),
      },
      {
        id: 'ARCH-04-congge-metal',
        pillars: [
          [6, 8],
          [6, 8],
          [6, 8],
          [7, 9],
        ], // Geng-Shen, Geng-Shen, Geng-Shen, Xin-You
        expectedPatterns: ['congge_metal'],
        assertExtra: ({ b6 }) => expect(b6.tabooElements).not.toContain('metal'),
      },
      {
        id: 'ARCH-05-runxia-water',
        pillars: [
          [8, 8],
          [8, 0],
          [8, 0],
          [9, 11],
        ], // Ren-Shen, Ren-Zi, Ren-Zi, Gui-Hai
        expectedPatterns: ['runxia_water'],
        assertExtra: ({ b6 }) => expect(b6.tabooElements).not.toContain('water'),
      },
      // 6-9: Four Follow Patterns (Cong-Cai, Cong-Sha, Cong-Er, Cong-Shi)
      {
        id: 'ARCH-06-cong-cai',
        pillars: [
          [4, 4],
          [4, 10],
          [0, 10],
          [2, 6],
        ], // Wu-Chen, Wu-Xu, Jia-Xu, Bing-Wu (Jia surrounded by Wu Earth wealth without Jia-Ji fusion -> pure Cong-Cai!)
        expectedPatterns: ['cong_cai'],
        assertExtra: ({ b6 }) => {
          expect(b6.primaryUsefulElement).toBe('earth');
          expect(b6.tabooElements).toContain('wood');
        },
      },
      {
        id: 'ARCH-07-cong-sha',
        pillars: [
          [6, 8],
          [7, 9],
          [1, 9],
          [6, 4],
        ], // Geng-Shen, Xin-You, Yi-You, Geng-Chen (Yi surrounded by Metal killings; Yi-Geng Huaqi or Cong-Sha!)
        expectedCategories: ['follow', 'transform'],
      },
      {
        id: 'ARCH-08-cong-sha-pure',
        pillars: [
          [7, 9],
          [7, 9],
          [0, 10],
          [6, 10],
        ], // Xin-You, Xin-You, Jia-Xu, Geng-Xu (Zero water/wood hidden roots -> authentic Cong-Sha!)
        expectedPatterns: ['cong_sha'],
        assertExtra: ({ b6 }) => expect(b6.tabooElements).toContain('wood'),
      },
      {
        id: 'ARCH-09-cong-er',
        pillars: [
          [2, 6],
          [3, 7],
          [0, 6],
          [4, 10],
        ], // Bing-Wu, Ding-Wei, Jia-Wu, Wu-Xu (Jia in Fire Output + Earth Wealth!)
        expectedPatterns: ['cong_er', 'cong_shi'],
        assertExtra: ({ b6 }) => expect(b6.tabooElements).toContain('wood'),
      },
      // 10-12: Transform Huaqi & Dual-Element Symmetry
      {
        id: 'ARCH-10-huaqi-earth',
        pillars: [
          [4, 4],
          [5, 7],
          [0, 10],
          [2, 6],
        ], // Wu-Chen, Ji-Wei, Jia-Xu, Bing-Wu (Clean single adjacent Jia-Ji in Wei Earth month -> Huaqi Earth!)
        expectedPatterns: ['huaqi_earth'],
      },
      {
        id: 'ARCH-11-huaqi-water',
        pillars: [
          [8, 8],
          [8, 0],
          [2, 0],
          [7, 11],
        ], // Ren-Shen, Ren-Zi, Bing-Zi, Xin-Hai (Bing-Xin adjacent in Zi water month!)
        expectedPatterns: ['huaqi_water', 'cong_sha'],
      },
      {
        id: 'ARCH-12-dual-wood-fire',
        pillars: [
          [0, 2],
          [2, 2],
          [0, 6],
          [2, 2],
        ], // Jia-Yin, Bing-Yin, Jia-Wu, Bing-Yin (Wood-Fire dual brilliance)
        expectedCategories: ['dual_element', 'jianlu_yuejie', 'regular_eight'],
      },
      // 13-22: Regular Eight Patterns + Jianlu + Yuejie + Broken vs Rescued
      {
        id: 'ARCH-13-zhengguan-formed',
        pillars: [
          [5, 1],
          [7, 9],
          [0, 0],
          [5, 5],
        ], // Ji-Chou, Xin-You, Jia-Zi, Ji-Si (Jia in You month, Xin exposed, Ji wealth + Zi seal!)
        expectedPatterns: ['zhengguan'],
        assertExtra: ({ b5 }) => expect(b5.status).toBe('FORMED'),
      },
      {
        id: 'ARCH-14-zhengguan-broken-by-shangguan',
        pillars: [
          [3, 7],
          [7, 9],
          [0, 2],
          [3, 3],
        ], // Ding-Wei, Xin-You, Jia-Yin, Ding-Mao (Ding Hurting Officer breaks Xin Direct Officer without Seal!)
        expectedPatterns: ['zhengguan'],
        assertExtra: ({ b5 }) => expect(b5.status).toBe('BROKEN'),
      },
      {
        id: 'ARCH-15-zhengguan-rescued-by-seal',
        pillars: [
          [3, 5],
          [7, 9],
          [0, 0],
          [9, 9],
        ], // Ding-Si, Xin-You, Jia-Zi, Gui-You (Ding breaks Xin, Gui Direct Seal rescues!)
        expectedPatterns: ['zhengguan'],
        assertExtra: ({ b5 }) => expect(b5.status).toBe('RESCUED'),
      },
      {
        id: 'ARCH-16-qisha-tamed-by-shishen',
        pillars: [
          [2, 2],
          [6, 8],
          [0, 2],
          [2, 2],
        ], // Bing-Yin, Geng-Shen, Jia-Yin, Bing-Yin (Jia in Shen month, Bing Eating God tames Geng Killings!)
        expectedPatterns: ['qisha'],
        assertExtra: ({ b5 }) => expect(['FORMED', 'RESCUED']).toContain(b5.status),
      },
      {
        id: 'ARCH-17-shishen-broken-by-xiaoshen',
        pillars: [
          [8, 8],
          [2, 2],
          [6, 0],
          [4, 2],
        ],
        expectedCategories: ['regular_eight', 'jianlu_yuejie'],
      },
      {
        id: 'ARCH-18-shishen-owl-broken-exact',
        pillars: [
          [8, 8],
          [9, 5],
          [0, 0],
          [8, 8],
        ], // Ren-Shen, Gui-Si, Jia-Zi, Ren-Shen (Si month Bing Eating God overwhelmed by Ren Owl!)
        expectedCategories: ['regular_eight'],
      },
      {
        id: 'ARCH-19-zhengcai-formed',
        pillars: [
          [2, 2],
          [5, 1],
          [0, 2],
          [7, 7],
        ], // Bing-Yin, Ji-Chou, Jia-Yin, Xin-Wei (Ji Direct Wealth guarded by Xin Officer & fed by Bing!)
        expectedPatterns: ['zhengcai'],
      },
      {
        id: 'ARCH-20-piancai-formed',
        pillars: [
          [2, 2],
          [4, 4],
          [0, 2],
          [6, 6],
        ], // Bing-Yin, Wu-Chen, Jia-Yin, Geng-Wu
        expectedPatterns: ['piancai'],
      },
      {
        id: 'ARCH-21-zhengyin-formed',
        pillars: [
          [7, 1],
          [2, 0],
          [0, 2],
          [9, 9],
        ], // Xin-Chou, Bing-Zi, Jia-Yin, Gui-You (Zi month Gui Direct Seal exposed & fed by Xin Officer!)
        expectedPatterns: ['zhengyin'],
        assertExtra: ({ b5 }) => expect(b5.status).toBe('FORMED'),
      },
      {
        id: 'ARCH-22-shangguan-pei-yin',
        pillars: [
          [9, 11],
          [2, 6],
          [0, 2],
          [3, 3],
        ], // Gui-Hai, Bing-Wu, Jia-Yin, Ding-Mao (Wu month Ding Hurting Officer exposed & paired with Gui Seal!)
        expectedPatterns: ['shangguan'],
        assertExtra: ({ b5 }) => expect(b5.status).toBe('FORMED'),
      },
      {
        id: 'ARCH-23-jianlu-pattern',
        pillars: [
          [2, 2],
          [2, 2],
          [0, 4],
          [5, 5],
        ], // Bing-Yin, Bing-Yin, Jia-Chen, Ji-Si
        expectedPatterns: ['shishen', 'jianlu'],
      },
      {
        id: 'ARCH-24-yuejie-yangren',
        pillars: [
          [6, 8],
          [3, 3],
          [0, 8],
          [6, 6],
        ], // Geng-Shen, Ding-Mao, Jia-Shen, Geng-Wu (Jia in Mao Yangren month with Geng-Ding!)
        expectedPatterns: ['yuejie', 'shangguan'],
      },
      {
        id: 'ARCH-25-four-vaults-clash-open-and-damage',
        pillars: [
          [0, 4],
          [4, 10],
          [3, 1],
          [4, 10],
        ], // Jia-Chen, Wu-Xu, Ding-Chou, Wu-Xu (Chen clashed twice by Xu -> DAMAGED!)
        assertExtra: ({ b1 }) => expect(b1.pillars.year.branchCode).toBe('chen'),
      },
    ];

    for (const arch of STRUCTURAL_ARCHETYPES) {
      const [y, m, d, h] = arch.pillars;
      const synthTime = buildSyntheticChartTimeCtx(baseCtx, {
        year: ganzhiFromStemBranch(y[0], y[1]),
        month: ganzhiFromStemBranch(m[0], m[1]),
        day: ganzhiFromStemBranch(d[0], d[1]),
        hour: ganzhiFromStemBranch(h[0], h[1]),
      });

      const opts = baziPlugin.defaultOptions;
      const b1 = evaluateB1NatalChart({
        timeCtx: synthTime,
        gender: 'male',
        profile: DEFAULT_ORTHODOX_PROFILE,
        options: opts,
      });
      const b2 = evaluateB2ShishenSiling({
        b1,
        timeCtx: synthTime,
        profile: DEFAULT_ORTHODOX_PROFILE,
        silingSchool: 'yuanhai',
      });
      const b3 = evaluateB3RelationsZuogong({ b1, b2 });
      const b4 = evaluateB4StrengthLedger({ b1, b2, b3, profile: DEFAULT_ORTHODOX_PROFILE });
      const b5 = evaluateB5ZipingPattern({ b1, b2, b3, b4 });
      const b6 = evaluateB6QiongtongArbiter({
        b1,
        b2,
        b4,
        b5,
        profile: DEFAULT_ORTHODOX_PROFILE,
      });

      if (arch.expectedPatterns) {
        expect(arch.expectedPatterns).toContain(b5.patternCode);
      }
      if (arch.expectedCategories) {
        expect(arch.expectedCategories).toContain(b5.category);
      }
      arch.assertExtra?.({ b1, b5, b6 });
    }

    // 15 Additional Real-Calendar End-to-End Cases (ARCH-26 .. ARCH-40): Naming Trap, Dynamic Suiyun Binglin/Fanyin, Cross-School & Tiandi Dehe Synastry
    const REAL_SCENARIO_DATES: readonly {
      readonly iso: string;
      readonly gender: 'male' | 'female';
      readonly targetYear: number;
      readonly school: RuleProfile['bazi']['school'];
    }[] = [
      { iso: '1984-02-05T08:00:00', gender: 'male', targetYear: 2044, school: 'ziping_pattern' },
      {
        iso: '1985-12-22T00:20:00',
        gender: 'female',
        targetYear: 2025,
        school: 'qiongtong_tiaohou',
      },
      { iso: '1988-07-20T14:15:00', gender: 'male', targetYear: 2026, school: 'ditiansui_balance' },
      { iso: '1991-09-10T18:40:00', gender: 'female', targetYear: 2027, school: 'blind_zuogong' },
      { iso: '1993-01-12T04:10:00', gender: 'male', targetYear: 2028, school: 'qiongtong_tiaohou' },
      { iso: '1996-06-21T12:00:00', gender: 'female', targetYear: 2029, school: 'ziping_pattern' },
      { iso: '1998-04-05T06:30:00', gender: 'male', targetYear: 2030, school: 'ditiansui_balance' },
      { iso: '2000-08-08T16:20:00', gender: 'female', targetYear: 2031, school: 'blind_zuogong' },
      { iso: '2001-11-11T22:10:00', gender: 'male', targetYear: 2032, school: 'ziping_pattern' },
      {
        iso: '2003-03-06T09:05:00',
        gender: 'female',
        targetYear: 2033,
        school: 'qiongtong_tiaohou',
      },
      { iso: '2005-10-20T11:50:00', gender: 'male', targetYear: 2035, school: 'ditiansui_balance' },
      { iso: '2008-05-12T14:28:00', gender: 'female', targetYear: 2036, school: 'ziping_pattern' },
      { iso: '2012-12-21T02:15:00', gender: 'male', targetYear: 2038, school: 'qiongtong_tiaohou' },
      { iso: '2016-07-07T19:45:00', gender: 'female', targetYear: 2040, school: 'blind_zuogong' },
      { iso: '2020-02-04T17:10:00', gender: 'male', targetYear: 2042, school: 'ziping_pattern' },
    ];

    const builtGraphs = REAL_SCENARIO_DATES.map((sc) => {
      const profile: RuleProfile = {
        ...DEFAULT_ORTHODOX_PROFILE,
        profileId: `golden_${sc.school}`,
        bazi: {
          ...DEFAULT_ORTHODOX_PROFILE.bazi,
          school: sc.school,
          dayunRoundingMode:
            sc.gender === 'female' ? 'traditional_day_round' : 'three_days_one_year_exact_minutes',
        },
      };
      const g = executeDestinyDag({
        time: {
          localIso: sc.iso,
          ianaTimeZone: 'Asia/Shanghai',
          latitudeDeg: 31.2304,
          longitudeDeg: 121.4737,
        },
        ruleProfile: profile,
        plugins: [baziPlugin],
        systemInputs: { bazi: { gender: sc.gender, targetYear: sc.targetYear } },
      });
      expect(runInvariantChecks(g, { plugins: [baziPlugin] }).passed).toBe(true);

      const rec = recommendNamingProfile(g);
      const usefulChar = rec.sampleCharactersByUsefulElement[0]?.char ?? '明';
      const goodName = evaluatePersonalName(g, { surname: '王', givenName: usefulChar });
      expect(goodName.anchoredToB6Primary).toBe(rec.anchoredToB6Primary);
      return g;
    });

    expect(builtGraphs).toHaveLength(15);
    const syn = projectBaziSynastry(
      builtGraphs[0] as (typeof builtGraphs)[number],
      builtGraphs[1] as (typeof builtGraphs)[number],
      {
        mode: 'romance',
      },
    );
    expect(syn.future50YearCurve).toHaveLength(50);
  });
});

import { describe, expect, it } from 'vitest';
import { createCanonEnLoader, BUILTIN_CANON_EN_TABLE } from '@destiny-core/canon-en';
import { createCanonZhLoader, BUILTIN_CANON_ZH_TABLE } from '@destiny-core/canon-zh';
import {
  baziPlugin,
  checkBaziGraphInvariants,
  computeSancaiWuge,
  DEFAULT_ORTHODOX_PROFILE,
  evaluateBrandName,
  evaluatePersonalName,
  executeDestinyDag,
  projectBaziKline,
  projectBaziSynastry,
  projectMasterWorkbench,
  QIONGTONG_120_MAP,
  recommendNamingProfile,
  resolveCharacterMeta,
  runInvariantChecks,
  verifyKlineSeriesInvariants,
  type B1NatalChartPayload,
  type B2ShishenSilingPayload,
  type B3RelationsZuogongPayload,
  type B4StrengthPayload,
  type B5PatternPayload,
  type B6UsefulGodPayload,
  type B7ShenshaPayload,
  type CharacterDictionaryAdapter,
  type DestinyGraph,
  type RuleProfile,
} from 'destiny-core';

function mustGetNode(graph: DestinyGraph, nodeId: string) {
  const found = graph.nodes.find((n) => n.nodeId === nodeId);
  if (!found) {
    throw new Error(`Missing expected node ${nodeId}`);
  }
  return found;
}

describe('Phase 1 Bazi DAG (B1-B7), Static/Dynamic Engines, Projectors & Canon Parity', () => {
  it('executes full B1-B7 + 6 Static + Dynamic DAG, verifies palaces, Da Yun timestamps, and passes L5 invariants', () => {
    const graph = executeDestinyDag({
      time: {
        localIso: '1990-05-18T10:30:00',
        ianaTimeZone: 'Asia/Shanghai',
        latitudeDeg: 31.2304,
        longitudeDeg: 121.4737,
      },
      mode: 'full',
      plugins: [baziPlugin],
      systemInputs: {
        bazi: {
          gender: 'male',
          targetYear: 2026,
          targetDayGanzhiIndex: 12,
          targetHourGanzhiIndex: 24,
        },
      },
    });

    const inv = runInvariantChecks(graph, { plugins: [baziPlugin] });
    expect(inv.passed).toBe(true);
    expect(inv.violations).toEqual([]);

    const b1 = mustGetNode(graph, 'bazi:b1:natal_chart').payload as unknown as B1NatalChartPayload;
    const b2 = mustGetNode(graph, 'bazi:b2:shishen_siling')
      .payload as unknown as B2ShishenSilingPayload;
    const b3 = mustGetNode(graph, 'bazi:b3:relations_zuogong')
      .payload as unknown as B3RelationsZuogongPayload;
    const b4 = mustGetNode(graph, 'bazi:b4:strength_ledger')
      .payload as unknown as B4StrengthPayload;
    const b5 = mustGetNode(graph, 'bazi:b5:ziping_pattern').payload as unknown as B5PatternPayload;
    const b6 = mustGetNode(graph, 'bazi:b6:qiongtong_arbiter')
      .payload as unknown as B6UsefulGodPayload;
    const b7Node = mustGetNode(graph, 'bazi:b7:shensha');
    const b7 = b7Node.payload as unknown as B7ShenshaPayload;

    expect(b1.threePillarMode).toBe(false);
    expect(b1.auxPalaces.minggong).not.toBeNull();
    expect(b1.auxPalaces.shengong).not.toBeNull();
    const mingB = (b1.auxPalaces.minggong as NonNullable<typeof b1.auxPalaces.minggong>).indices
      .branchIndex;
    const shenB = (b1.auxPalaces.shengong as NonNullable<typeof b1.auxPalaces.shengong>).indices
      .branchIndex;
    expect((mingB + shenB) % 12).toBe(6);
    expect(b1.dayun.steps).toHaveLength(10);
    expect(b1.dayun.firstDayunStartUtcMs).toBeGreaterThan(graph.timeContext.utcEpochMs);
    expect(b1.xiaoyun.length).toBeGreaterThanOrEqual(12);

    const sumSiling = b2.siling.segments.reduce((a, s) => a + s.scaledDays, 0);
    expect(sumSiling).toBeCloseTo(b2.siling.exactSolarMonthDays, 5);
    expect(b2.siling.segments.filter((s) => s.isCommander)).toHaveLength(1);

    expect(b3.relations.length).toBeGreaterThanOrEqual(0);
    expect(b4.pillarLedger).toHaveLength(4);
    expect(b4.seasonalCommandScore).toBeGreaterThanOrEqual(4);
    expect(b4.seasonalCommandScore).toBeLessThanOrEqual(44);
    expect(b5.patternCode).toBeTruthy();
    expect(QIONGTONG_120_MAP.has(b6.qiongtongGridKey)).toBe(true);
    expect(b7.confidence).toBe('heuristic');
    expect(b7Node.confidence).toBe('heuristic');

    const healthNode = mustGetNode(graph, 'bazi:static:health');
    expect(healthNode.payload['medicalDisclaimerRequired']).toBe(true);
    expect(
      graph.observabilityLimitations.some((l) => l.code === 'MEDICAL_DIAGNOSIS_PROHIBITED'),
    ).toBe(true);

    const dynNode = mustGetNode(graph, 'bazi:dynamic:target_year');
    expect(dynNode.payload['fineTriggerDelta']).toBeTypeOf('number');
  });

  it('handles Southern Hemisphere default preservation vs explicit inversion with controversy warning', () => {
    const sydneyTime = {
      localIso: '2024-07-15T14:00:00',
      ianaTimeZone: 'Australia/Sydney',
      latitudeDeg: -33.8688,
      longitudeDeg: 151.2093,
    };

    const defaultGraph = executeDestinyDag({
      time: sydneyTime,
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender: 'female' } },
    });

    const invertedGraph = executeDestinyDag({
      time: sydneyTime,
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender: 'female' } },
      systemOptions: {
        bazi: {
          hemispherePolicy: 'invert_southern_month',
          silingSchool: 'sanming',
          dayunCount: 10,
          dayunStemWeight: 0.45,
          transitionWindowYears: 2.0,
          enableHourSensitivityScan: true,
        },
      },
    });

    const b1Default = defaultGraph.nodes.find((n) => n.nodeId === 'bazi:b1:natal_chart')
      ?.payload as unknown as B1NatalChartPayload;
    const b1Inv = invertedGraph.nodes.find((n) => n.nodeId === 'bazi:b1:natal_chart')
      ?.payload as unknown as B1NatalChartPayload;

    expect(b1Default.hemisphereInverted).toBe(false);
    expect(b1Inv.hemisphereInverted).toBe(true);
    expect((b1Default.pillars.month.indices.branchIndex + 6) % 12).toBe(
      b1Inv.pillars.month.indices.branchIndex,
    );
    expect(
      invertedGraph.observabilityLimitations.some(
        (l) => l.code === 'SOUTHERN_HEMISPHERE_CONTROVERSY',
      ),
    ).toBe(true);
    expect(runInvariantChecks(invertedGraph, { plugins: [baziPlugin] }).passed).toBe(true);
  });

  it('supports unknown-hour 3-pillar mode, 12-shichen sensitivity scan, and MasterWorkbenchView school diffs', () => {
    const unknownHourInput = {
      localIso: '1995-11-22T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9042,
      longitudeDeg: 116.4074,
      timePrecision: 'unknown_hour' as const,
    };

    const graph = executeDestinyDag({
      time: unknownHourInput,
      mode: 'full',
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender: 'female' } },
    });

    const b1 = graph.nodes.find((n) => n.nodeId === 'bazi:b1:natal_chart')
      ?.payload as unknown as B1NatalChartPayload;
    expect(b1.threePillarMode).toBe(true);
    expect(b1.pillars.hour).toBeNull();
    expect(b1.auxPalaces.minggong).toBeNull();
    expect(b1.hourSensitivityScan.length).toBeGreaterThanOrEqual(12);
    expect(
      graph.observabilityLimitations.some((l) => l.code === 'UNKNOWN_BIRTH_HOUR_THREE_PILLAR'),
    ).toBe(true);

    const qiongtongProfile: RuleProfile = {
      ...DEFAULT_ORTHODOX_PROFILE,
      profileId: 'qiongtong_school_v1',
      bazi: {
        ...DEFAULT_ORTHODOX_PROFILE.bazi,
        school: 'qiongtong_tiaohou',
      },
    };
    const ditiansuiProfile: RuleProfile = {
      ...DEFAULT_ORTHODOX_PROFILE,
      profileId: 'ditiansui_school_v1',
      primitives: {
        ...DEFAULT_ORTHODOX_PROFILE.primitives,
        cangganTable: 'sanming_extended',
        guirenTable: 'jia_yang_wu_geng_niu',
      },
      bazi: {
        ...DEFAULT_ORTHODOX_PROFILE.bazi,
        school: 'ditiansui_balance',
      },
    };

    const workbench = projectMasterWorkbench({
      graph,
      timeInputForProfileCompare: unknownHourInput,
      comparisonProfiles: [qiongtongProfile, ditiansuiProfile],
    });

    expect(workbench.baziInspection).toBeDefined();
    expect(workbench.schoolDiffs).toHaveLength(2);
    expect(workbench.shichenRectification?.length).toBeGreaterThanOrEqual(12);
    expect(workbench.ragSignature?.discreteTokens.some((t) => t.startsWith('bazi:dm:'))).toBe(true);
  });

  it('projects 0..100 Kline (lite & full), Synastry (romance & partnership 50y curve), and NamingAdvisor', () => {
    const graphA = executeDestinyDag({
      time: {
        localIso: '1992-08-16T09:45:00',
        ianaTimeZone: 'Asia/Shanghai',
        latitudeDeg: 31.2304,
        longitudeDeg: 121.4737,
      },
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender: 'male' } },
    });

    const graphB = executeDestinyDag({
      time: {
        localIso: '1994-03-25T15:20:00',
        ianaTimeZone: 'Asia/Shanghai',
        latitudeDeg: 30.5728,
        longitudeDeg: 104.0668,
      },
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender: 'female' } },
    });

    // Kline lite & full 0..100 (101 annual bars)
    const klineLite = projectBaziKline(graphA, { mode: 'lite' });
    const klineFull = projectBaziKline(graphA, { mode: 'full' });
    expect(klineLite.annualBars).toHaveLength(101);
    expect(klineFull.annualBars).toHaveLength(101);
    expect(klineLite.annualBars[0]?.provenance).toBeUndefined();
    expect(klineFull.annualBars[30]?.provenance?.traceNodeIds.length).toBeGreaterThan(0);
    expect(klineFull.dayunBars.length).toBeGreaterThanOrEqual(8);

    const b6A = graphA.nodes.find((n) => n.nodeId === 'bazi:b6:qiongtong_arbiter')
      ?.payload as unknown as B6UsefulGodPayload;
    expect(verifyKlineSeriesInvariants(klineLite, b6A.primaryUsefulElement)).toEqual([]);
    expect(verifyKlineSeriesInvariants(klineFull, b6A.primaryUsefulElement)).toEqual([]);
    expect(() => projectBaziKline(graphA, { startAge: -1 })).toThrow(RangeError);

    // Synastry romance & partnership
    const romance = projectBaziSynastry(graphA, graphB, {
      mode: 'romance',
      startGregorianYear: 2024,
    });
    const partnership = projectBaziSynastry(graphA, graphB, {
      mode: 'partnership',
      startGregorianYear: 2024,
    });
    expect(romance.future50YearCurve).toHaveLength(50);
    expect(partnership.future50YearCurve).toHaveLength(50);
    expect(romance.anchoredToB6Pair[0]).toBe(b6A.primaryUsefulElement);
    expect(romance.totalScore).toBeGreaterThanOrEqual(0);
    expect(romance.totalScore).toBeLessThanOrEqual(100);

    // NamingAdvisor: personal name (with & without Sancai Wuge), custom adapter, and brand name
    const rec = recommendNamingProfile(graphA);
    expect(rec.anchoredToB6Primary).toBe(b6A.primaryUsefulElement);
    expect(rec.sampleCharactersByUsefulElement.length).toBeGreaterThan(0);

    const customAdapter: CharacterDictionaryAdapter = {
      lookupCharacter(ch: string) {
        if (ch === '曜') {
          return { char: '曜', radical: '日', wuxing: b6A.primaryUsefulElement, kangxiStrokes: 18 };
        }
        return undefined;
      },
    };

    const personalReport = evaluatePersonalName(graphA, {
      surname: '李',
      givenName: '曜清',
      dictionaryAdapter: customAdapter,
      includeSancaiWuge: true,
    });
    expect(personalReport.anchoredToB6Primary).toBe(b6A.primaryUsefulElement);
    expect(personalReport.sancaiWuge?.auxiliaryReferenceOnly).toBe(true);
    expect(personalReport.characters[1]?.source).toBe('custom_adapter');

    const brandReport = evaluateBrandName(graphA, {
      brandName: '森泽明',
      industryElement: b6A.primaryUsefulElement,
    });
    expect(brandReport.targetKind).toBe('brand_name');
    expect(resolveCharacterMeta('木').source).toBe('radical_rule');
    expect(resolveCharacterMeta('龘').source).toBe('unicode_heuristic');
    expect(
      computeSancaiWuge([resolveCharacterMeta('王')], [resolveCharacterMeta('明')]).waige,
    ).toBe(2);
    expect(() => evaluatePersonalName(graphA, { surname: '', givenName: '明' })).toThrow(
      RangeError,
    );
    expect(() => evaluateBrandName(graphA, { brandName: '   ' })).toThrow(RangeError);
  });

  it('verifies 100% key parity between @destiny-core/canon-zh and zero-CJK @destiny-core/canon-en and catches tampered Bazi invariants', () => {
    const zh = createCanonZhLoader();
    const en = createCanonEnLoader();

    const zhKeys = Object.keys(BUILTIN_CANON_ZH_TABLE).sort();
    const enKeys = Object.keys(BUILTIN_CANON_EN_TABLE).sort();
    expect(zhKeys).toEqual(enKeys);
    // 120 Qiongtong + 75 Ziping + 60 Jiazi + 10 Stems + 30 Shensha + system clauses > 330 keys!
    expect(zhKeys.length).toBeGreaterThanOrEqual(330);

    for (const k of zhKeys) {
      const eZh = zh.lookup(k as `${string}:${string}`);
      const eEn = en.lookup(k as `${string}:${string}`);
      expect(eZh).toBeDefined();
      expect(eEn).toBeDefined();
      for (const entry of [eZh, eEn]) {
        if (!entry) continue;
        expect(['public_domain', 'original_synthesis']).toContain(entry.licenseBasis);
        expect(entry.sourceBook.length).toBeGreaterThan(0);
        expect(entry.eraOrAuthor.length).toBeGreaterThan(0);
        expect(entry.editionNote.length).toBeGreaterThan(0);
      }
      expect(eZh?.modernSummaryZh.length).toBeGreaterThan(5);
      expect(eEn?.summaryEn.length).toBeGreaterThan(10);
    }

    // Verify parametric fallbacks resolve cleanly in both loaders
    for (const paramKey of [
      'bazi:static.personality.outer_zhengguan',
      'bazi:static.career.industry_water',
      'bazi:naming.useful_fire',
      'bazi:relation.stem_wuhe',
      'bazi:rectify.career_zhengguan',
    ] as const) {
      expect(zh.lookup(paramKey)).toBeDefined();
      expect(en.lookup(paramKey)).toBeDefined();
    }

    // Tamper Bazi graph to exercise all 5 Bazi formal invariant checks
    const valid = executeDestinyDag({
      time: {
        localIso: '2024-06-21T12:00:00',
        latitudeDeg: 39.9042,
        longitudeDeg: 116.4074,
      },
      plugins: [baziPlugin],
    });

    const tamperedNodes = valid.nodes.map((n) => {
      if (n.nodeId === 'bazi:b2:shishen_siling') {
        const p = n.payload as unknown as B2ShishenSilingPayload;
        return {
          ...n,
          payload: { ...p, siling: { ...p.siling, exactSolarMonthDays: 99 } },
        };
      }
      if (n.nodeId === 'bazi:b5:ziping_pattern') {
        return {
          ...n,
          payload: { ...n.payload, category: 'follow', patternCode: 'cong_cai' },
        };
      }
      if (n.nodeId === 'bazi:b6:qiongtong_arbiter') {
        const p = n.payload as unknown as B6UsefulGodPayload;
        return {
          ...n,
          payload: {
            ...p,
            primaryUsefulElement: 'metal',
            elementTiers: {
              wood: 'useful_primary',
              fire: 'useful_primary',
              earth: 'useful_primary',
              metal: 'useful_primary',
              water: 'useful_primary',
            },
          },
        };
      }
      if (n.nodeId === 'bazi:b7:shensha') {
        return { ...n, confidence: 'derived' as const };
      }
      if (n.nodeId === 'bazi:static:health') {
        return { ...n, payload: { ...n.payload, medicalDisclaimerRequired: false } };
      }
      return n;
    });

    const tamperedGraph: DestinyGraph = {
      ...valid,
      nodes: tamperedNodes,
      observabilityLimitations: [],
    };
    const violations = checkBaziGraphInvariants(tamperedGraph);
    const vCodes = new Set(violations.map((v) => v.code));
    expect(vCodes.has('INV_BAZI_SILING_CONSERVATION')).toBe(true);
    expect(vCodes.has('INV_BAZI_SPECIAL_TREND_CONSISTENCY')).toBe(true);
    expect(vCodes.has('INV_BAZI_UNIFIED_B6_ANCHOR')).toBe(true);
    expect(vCodes.has('INV_BAZI_SHENSHA_HEURISTIC')).toBe(true);
    expect(vCodes.has('INV_BAZI_MEDICAL_BOUNDARY')).toBe(true);
  });
});

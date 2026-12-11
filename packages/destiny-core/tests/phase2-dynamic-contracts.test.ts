import { describe, expect, it, vi } from 'vitest';
import * as ziweiAdapter from '../src/systems/ziwei/adapter.js';
import * as astrologyAdapter from '../src/systems/astrology/adapter.js';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import {
  executePhase2Dag,
  resolveCanonicalTimeContext,
  adaptIztro,
  computeZiweiOverlays,
  detectTripleSihuaStacks,
  diagnoseZiweiLines,
  ziweiPairFlying,
  ZHONGZHOU_SIXTY_SYSTEMS,
  lookupSixtySystem,
  computeAstrologyChart,
  DEFAULT_ASTROLOGY_PROFILE,
  DEFAULT_ZIWEI_PROFILE,
  ZHONGZHOU_SIHUA,
  lillyDignityScore,
  secondaryProgressions,
  solarArcDirections,
  annualProfection,
  eclipseHouseEvents,
  evaluateElection,
  solarReturnTimes,
  majorCycleAlerts,
  astrologySynastry,
  compositeMidpoint,
  projectFusedWealth,
  projectMultiSystemSynastry,
  mapTaggedNodes,
  synthesizeEvidence,
  buildSynthesisStep,
  executeDestinyDag,
  packEvidence,
  verifyAiClaims,
  type LifeDomainEvidence,
  baziPlugin,
  projectBaziKline,
  projectMasterWorkbench,
  projectAuspicious,
  executePhase3Dag,
  runInvariantChecks,
} from '../src/index.js';
const input = {
  localIso: '1990-06-15T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.2,
  longitudeDeg: 121.5,
};
const time = resolveCanonicalTimeContext(input);
const target = resolveCanonicalTimeContext({ ...input, localIso: '2024-02-10T12:00:00' });
describe('Phase 2 temporal and relationship contracts', () => {
  it('retains three-layer stacked transformations and opposing Ji without averaging', () => {
    const stacks = detectTripleSihuaStacks(
      ['natal', 'decadal', 'yearly'].map((scope) => ({
        scope,
        transformations: [
          { transformation: 'lu', palaceIndex: 0 },
          { transformation: 'ji', palaceIndex: 6 },
        ],
      })),
    );
    expect(stacks).toHaveLength(2);
    expect(stacks.find((s) => s.transformation === 'lu')?.scopes).toEqual([
      'natal',
      'decadal',
      'yearly',
    ]);
    expect(stacks.find((s) => s.transformation === 'lu')?.opposingJiScopes).toHaveLength(3);
  });
  it('maps five Ziwei scopes, six axes and all sixty positional systems', () => {
    const natal = adaptIztro(time, 'male');
    const overlays = computeZiweiOverlays(time, target, 'male');
    expect(overlays.layers.map((l) => l.scope)).toEqual([
      'natal',
      'decadal',
      'yearly',
      'monthly',
      'daily',
    ]);
    expect(
      overlays.layers.every((l) => l.palaces.length === 12 && l.transformations.length === 4),
    ).toBe(true);
    expect(overlays.contacts.length).toBeGreaterThan(0);
    expect(diagnoseZiweiLines(natal)).toHaveLength(6);
    expect(ziweiPairFlying(natal, natal).contacts).toHaveLength(96);
    expect(ZHONGZHOU_SIXTY_SYSTEMS).toHaveLength(60);
    for (const system of ZHONGZHOU_SIXTY_SYSTEMS)
      expect(lookupSixtySystem(system.axis, system.stars)?.systemId).toBe(system.systemId);
    expect(lookupSixtySystem(0, ['not_a_star'])).toBeNull();
    const taisui = computeZiweiOverlays(time, target, 'female', {
      ...DEFAULT_ZIWEI_PROFILE,
      monthlyMethod: 'taisui',
    });
    expect(taisui.layers.find((l) => l.scope === 'monthly')?.index).toBe(
      taisui.layers.find((l) => l.scope === 'yearly')?.index,
    );
    expect(() => computeZiweiOverlays(target, time, 'male')).toThrow();
  });
  it('evaluates progressions, solar arcs, annual lords, eclipses and election criteria', () => {
    const chart = computeAstrologyChart(time.utcEpochMs, 31.2, 121.5);
    const progress = secondaryProgressions(chart, target.utcEpochMs);
    expect(Object.keys(progress)).toHaveLength(14);
    expect(secondaryProgressions(chart, chart.utcMs).sun).toBeCloseTo(
      chart.bodies.sun?.longitude ?? 0,
      2,
    );
    const directed = solarArcDirections(chart, target.utcEpochMs);
    const arcs = Object.entries(directed).map(
      ([name, lon]) => (lon - (chart.bodies[name]?.longitude ?? 0) + 360) % 360,
    );
    expect(Math.max(...arcs) - Math.min(...arcs)).toBeLessThan(1e-8);
    expect(annualProfection(chart, 0).house).toBe(1);
    expect(annualProfection(chart, 12).house).toBe(1);
    expect(() => annualProfection(chart, -1)).toThrow();
    const eclipses = eclipseHouseEvents(chart, Date.UTC(2024, 0, 1), Date.UTC(2025, 0, 1));
    expect(eclipses.some((e) => e.kind === 'solar' && new Date(e.utcMs).getUTCMonth() === 3)).toBe(
      true,
    );
    expect(eclipses.every((e) => e.house >= 1 && e.house <= 12)).toBe(true);
    expect(typeof evaluateElection(chart).eligible).toBe('boolean');
    expect(solarReturnTimes(chart, Date.UTC(2024, 0, 1), Date.UTC(2025, 0, 1))).toHaveLength(1);
    expect(Array.isArray(majorCycleAlerts(chart, Date.UTC(2024, 0, 1), Date.UTC(2024, 1, 1)))).toBe(
      true,
    );
  });
  it('uses a common frame in comparison charts and surfaces antipodal ambiguity', () => {
    expect(compositeMidpoint(350, 10)).toEqual({ longitude: 0, ambiguous: false });
    expect(compositeMidpoint(0, 180)).toEqual({ longitude: null, ambiguous: true });
    const a = computeAstrologyChart(time.utcEpochMs, 31, 121);
    const same = astrologySynastry(a, a);
    expect(same.composite.sun?.longitude).toBe(a.bodies.sun?.longitude);
    const b = computeAstrologyChart(time.utcEpochMs, 31, 121, {
      ...DEFAULT_ASTROLOGY_PROFILE,
      zodiac: 'sidereal_lahiri',
    });
    expect(() => astrologySynastry(a, b)).toThrow();
    const graph = executePhase2Dag({ time, gender: 'male' });
    expect(projectMultiSystemSynastry(graph, graph).ziwei?.contacts).toHaveLength(96);
  });
  it('preserves staged money and rejects unbacked or non-conserved allocations', () => {
    const graph = executePhase2Dag({ time, gender: 'male' });
    const stage = {
      stageId: 'one',
      amountMinorUnits: 100,
      allocations: [
        { bucket: 'liquid', amountMinorUnits: 60 },
        { bucket: 'property', amountMinorUnits: 40 },
      ],
      baziEvidenceIds: ['bazi:b3:relations_zuogong'],
      ziweiEvidenceIds: ['ziwei:palace:0'],
    };
    expect(projectFusedWealth(graph, [stage])[0]?.amountMinorUnits).toBe(100);
    expect(() => projectFusedWealth(graph, [{ ...stage, amountMinorUnits: 101 }])).toThrow();
    expect(() => projectFusedWealth(graph, [{ ...stage, amountMinorUnits: 0.1 }])).toThrow();
    expect(() => projectFusedWealth(graph, [{ ...stage, ziweiEvidenceIds: [] }])).toThrow();
    expect(() =>
      projectFusedWealth(graph, [
        stage,
        {
          ...stage,
          stageId: 'two',
          amountMinorUnits: 101,
          allocations: [{ bucket: 'liquid', amountMinorUnits: 101 }],
        },
      ]),
    ).toThrow();
    expect(
      projectFusedWealth(graph, [
        stage,
        {
          ...stage,
          stageId: 'two',
          externalFlowMinorUnits: 1,
          amountMinorUnits: 101,
          allocations: [{ bucket: 'liquid', amountMinorUnits: 101 }],
        },
      ]),
    ).toHaveLength(2);
  });
  it('exposes sourced bilingual clauses and school-specific tables', () => {
    for (const key of [
      'ziwei:ziwei_topology',
      'astrology:astrology_scores',
      'synthesis:conflicts_with',
    ] as const) {
      expect(createCanonEnLoader().lookup(key)).toBeDefined();
      expect(createCanonZhLoader().lookup(key)).toBeDefined();
    }
    expect(ZHONGZHOU_SIHUA.戊[2]).toBe('太阳');
    expect(lillyDignityScore('neptune', 0, true).total).toBe(0);
  });
});
describe('L3 provenance and L5 fail-closed contracts', () => {
  it('resolves every full Kline graph trace and rejects dangling references at L5', () => {
    const graph = executeDestinyDag({
      time,
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender: 'male' } },
    });
    const full = projectBaziKline(graph, { mode: 'full' });
    const lite = projectBaziKline(graph, { mode: 'lite' });
    const nodes = new Set(graph.nodes.map((n) => n.nodeId));
    const edges = new Set(graph.edges.map((e) => e.edgeId));
    const traces = full.annualBars.flatMap((bar) => (bar.provenance ? [bar.provenance] : []));
    const danglingNodes = traces
      .flatMap((p) => p.traceNodeIds)
      .filter((id) => !nodes.has(id)).length;
    const danglingEdges = traces
      .flatMap((p) => p.traceEdgeIds)
      .filter((id) => !edges.has(id)).length;
    expect({ danglingNodes, danglingEdges }).toEqual({ danglingNodes: 0, danglingEdges: 0 });
    expect(traces.flatMap((p) => p.dynamicEventIds).length).toBeGreaterThan(0);
    for (const p of traces)
      expect(() => packEvidence(graph, [...p.traceNodeIds, ...p.traceEdgeIds])).not.toThrow();
    expect(full.annualBars.map(({ provenance: _p, ...bar }) => bar)).toEqual(lite.annualBars);
    expect(runInvariantChecks(graph, { klineSeries: [full] }).passed).toBe(true);
    const first = full.annualBars[0],
      firstTrace = traces[0];
    if (!first || !firstTrace) throw new Error('Missing Kline fixture.');
    const broken = {
      ...full,
      annualBars: [
        {
          ...first,
          provenance: {
            ...firstTrace,
            traceEdgeIds: ['missing:edge'],
            traceNodeIds: ['missing:node'],
          },
        },
      ],
    };
    expect(
      runInvariantChecks(graph, { klineSeries: [broken] }).violations.map((v) => v.code),
    ).toEqual(expect.arrayContaining(['INV_KLINE_DANGLING_NODE', 'INV_KLINE_DANGLING_EDGE']));
  });
  it.each(['2024-02-05', '2023-01-25'])(
    'propagates the %s stagger warning through DAG and workbench',
    (date) => {
      const asOf = resolveCanonicalTimeContext({ ...input, localIso: date + 'T12:00:00' });
      const step = buildSynthesisStep([], [], {
        referenceYear: Number(date.slice(0, 4)),
        asOfUtcMs: asOf.utcEpochMs,
        ianaTimeZone: 'Asia/Shanghai',
      });
      const graph = executeDestinyDag({ time: asOf, customSteps: [step] });
      expect(graph.observabilityLimitations.map((l) => l.code)).toContain('SPRING_LICHUN_STAGGER');
      expect(graph.nodes.find((n) => n.nodeId === 'synthesis:boundary_warning')?.payload.year).toBe(
        Number(date.slice(0, 4)),
      );
      expect(projectMasterWorkbench({ graph }).observabilityLimitations).toEqual(
        graph.observabilityLimitations,
      );
      expect(
        synthesizeEvidence([], { asOfUtcMs: asOf.utcEpochMs, ianaTimeZone: 'Asia/Shanghai' })
          .boundaryWarning?.year,
      ).toBe(Number(date.slice(0, 4)));
      expect(() => synthesizeEvidence([], { asOfUtcMs: NaN })).toThrow(
        'Invalid synthesis asOfUtcMs',
      );
    },
  );
  it('exposes the same medical limitation through the bare election and graph exports', () => {
    const election = {
      activity: 'cesarean' as const,
      participants: [],
      candidates: [time],
      childGender: 'female' as const,
      medicalWindow: {
        startUtcMs: time.utcEpochMs - 1,
        endUtcMs: time.utcEpochMs + 1,
        clinicianApproved: true as const,
      },
    };
    const result = projectAuspicious(election);
    const graph = executePhase3Dag({ time, systems: { almanac: { election } } });
    expect(result.observabilityLimitations).toEqual(
      graph.observabilityLimitations.filter((l) => l.systemId === 'almanac'),
    );
    expect(result.observabilityLimitations.map((l) => l.code)).toContain(
      'CESAREAN_MEDICAL_PRIORITY',
    );
    expect(
      projectAuspicious({ activity: 'travel', participants: [], candidates: [time] })
        .observabilityLimitations,
    ).toEqual([]);
  });
  it('builds interval qualified graph edges with original evidence nodes', () => {
    const graph = executePhase2Dag({ time, gender: 'male' });
    const tags = mapTaggedNodes(graph.nodes, 'astrology');
    expect(new Set(tags.map((t) => t.domain)).size).toBe(8);
    const evidence: LifeDomainEvidence[] = [
      {
        id: 'a',
        systemId: 'bazi',
        domain: 'wealth_resource',
        polarity: 'support',
        facet: 'resources',
        nodeIds: ['bazi:b3:relations_zuogong'],
      },
      {
        id: 'b',
        systemId: 'ziwei',
        domain: 'wealth_resource',
        polarity: 'challenge',
        facet: 'resources',
        nodeIds: ['ziwei:palace:0'],
      },
    ];
    const step = buildSynthesisStep(evidence, []);
    const out = step.execute(new Map(graph.nodes.map((n) => [n.nodeId, n])));
    expect(out.edges?.[0]?.relationType).toBe('CONFLICTS_WITH');
    expect(() => step.execute(new Map())).toThrow();
    const dynamic = evidence.map((e, i) => ({
      ...e,
      temporal: {
        sliceId: e.id,
        systemId: e.systemId,
        basis: 'gregorian' as const,
        explicitBounds: { startUtcMs: Date.UTC(2024, 1, 5), endUtcMs: Date.UTC(2024, 1, 8 + i) },
      },
    }));
    expect(
      synthesizeEvidence(dynamic, { referenceYear: 2024, asOfUtcMs: Date.UTC(2024, 1, 6) })
        .boundaryWarning,
    ).not.toBeNull();
    expect(
      synthesizeEvidence(dynamic, { referenceYear: 2024, asOfUtcMs: Date.UTC(2024, 2, 6) })
        .boundaryWarning,
    ).toBeNull();
    expect(() =>
      synthesizeEvidence([evidence[0] as LifeDomainEvidence, evidence[0] as LifeDomainEvidence]),
    ).toThrow();
    expect(() =>
      synthesizeEvidence([
        {
          ...(dynamic[0] as LifeDomainEvidence),
          temporal: {
            sliceId: 'bad',
            systemId: 'bazi',
            basis: 'gregorian',
            explicitBounds: { startUtcMs: NaN, endUtcMs: 10 },
          },
        },
      ]),
    ).toThrow();
  });
  it('verifies exact bounded Chinese syntax and rejects unsupported or confidence-inflated claims', () => {
    const graph = executePhase2Dag({ time, gender: 'male' });
    expect(
      verifyAiClaims(
        graph,
        '年柱为庚午。年柱为甲子。太阳在双子座。太阳在白羊座。太阳生年化禄。天同生年化忌。',
      )[0]?.verified,
    ).toBe(true);
    expect(
      verifyAiClaims(
        graph,
        '年柱为庚午。年柱为甲子。太阳在双子座。太阳在白羊座。太阳生年化禄。天同生年化忌。',
      ).map((r) => r.verified),
    ).toEqual([true, false, true, false, true, true]);
    const sun = graph.nodes.find((n) => n.nodeId === 'astrology:body:sun');
    expect(verifyAiClaims(graph, `太阳在第${String(sun?.payload.house)}宫`)[0]?.verified).toBe(
      true,
    );
    const report = verifyAiClaims(graph, [
      {
        claimId: 'inflated',
        claimedConfidence: 'exact',
        assertionPredicate: { kind: 'has_node', nodeId: 'astrology:body:sun' },
      },
    ]);
    expect(report[0]?.verified).toBe(false);
    expect(report[0]?.mismatchReasonClauseKey).toBe('verifier:confidence_inflation');
    const edge = graph.edges.find((e) => e.relationType === 'SIHUA_FLY');
    expect(packEvidence(graph, [edge?.edgeId as string]).edges).toHaveLength(1);
    expect(verifyAiClaims(graph, 'node[x].field = null')[0]?.verified).toBe(false);
    expect(verifyAiClaims(graph, 'node[x].field = oops')[0]?.verified).toBe(false);
    expect(executeDestinyDag({ time }).query({ kind: 'all', predicates: [] }).matched).toBe(false);
  });
});

it('projects frozen synastry without rerunning natal adapters', () => {
  const graph = executePhase2Dag({ time, gender: 'male' });
  const natalZiwei = adaptIztro(time, 'male');
  const natalAstrology = computeAstrologyChart(time.utcEpochMs, 31.2, 121.5);
  const ziweiSpy = vi.spyOn(ziweiAdapter, 'adaptIztro');
  const astrologySpy = vi.spyOn(astrologyAdapter, 'computeAstrologyChart');
  try {
    const projected = projectMultiSystemSynastry(graph, graph);
    expect(projected.ziwei).toEqual(ziweiPairFlying(natalZiwei, natalZiwei));
    expect(projected.astrology).toEqual(astrologySynastry(natalAstrology, natalAstrology));
    expect(ziweiSpy).not.toHaveBeenCalled();
    expect(astrologySpy).not.toHaveBeenCalled();
  } finally {
    ziweiSpy.mockRestore();
    astrologySpy.mockRestore();
  }
});

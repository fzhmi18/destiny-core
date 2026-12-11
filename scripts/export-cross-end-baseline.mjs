import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  baziPlugin,
  buildAstrologySteps,
  buildZiweiSteps,
  DEFAULT_ASTROLOGY_PROFILE,
  DEFAULT_ORTHODOX_PROFILE,
  DEFAULT_ZIWEI_PROFILE,
  executeDestinyDag,
  projectBaziKline,
  projectMultiSystemSynastry,
  resolveCanonicalTimeContext,
  runInvariantChecks,
} from '../packages/destiny-core/dist/index.js';

const ROOT = resolve(import.meta.dirname, '..');

const SINGLE_CASES = [
  {
    caseId: 'baseline_single_01_shanghai_summer_male',
    gender: 'male',
    time: {
      localIso: '1990-06-15T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.2304,
      longitudeDeg: 121.4737,
    },
  },
  {
    caseId: 'baseline_single_02_beijing_winter_female',
    gender: 'female',
    time: {
      localIso: '1992-12-20T08:15:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9042,
      longitudeDeg: 116.4074,
    },
  },
  {
    caseId: 'baseline_single_03_newyork_spring_male',
    gender: 'male',
    time: {
      localIso: '1988-03-21T06:45:00',
      ianaTimeZone: 'America/New_York',
      latitudeDeg: 40.7128,
      longitudeDeg: -74.006,
    },
  },
  {
    caseId: 'baseline_single_04_london_autumn_female',
    gender: 'female',
    time: {
      localIso: '1996-09-23T19:30:00',
      ianaTimeZone: 'Europe/London',
      latitudeDeg: 51.5074,
      longitudeDeg: -0.1278,
    },
  },
  {
    caseId: 'baseline_single_05_tokyo_lichun_male',
    gender: 'male',
    time: {
      localIso: '2000-02-04T21:40:00',
      ianaTimeZone: 'Asia/Tokyo',
      latitudeDeg: 35.6762,
      longitudeDeg: 139.6503,
    },
  },
];

function buildTriSystemGraph(spec) {
  const timeCtx = resolveCanonicalTimeContext(spec.time);
  const customSteps = [
    ...buildZiweiSteps(timeCtx, spec.gender, DEFAULT_ZIWEI_PROFILE),
    ...buildAstrologySteps(timeCtx, DEFAULT_ASTROLOGY_PROFILE),
  ];
  const graph = executeDestinyDag({
    time: timeCtx,
    mode: 'full',
    ruleProfile: DEFAULT_ORTHODOX_PROFILE,
    plugins: [baziPlugin],
    customSteps,
    systemInputs: { bazi: { gender: spec.gender } },
  });
  const inv = runInvariantChecks(graph, { plugins: [baziPlugin] });
  if (!inv.passed) throw new Error(`Invariant failed for ${spec.caseId}`);
  return graph;
}

function summarizeSingle(spec, graph) {
  const byId = new Map(graph.nodes.map((n) => [n.nodeId, n.payload]));
  const b1 = byId.get('bazi:b1:natal_chart');
  const b5 = byId.get('bazi:b5:ziping_pattern');
  const b6 = byId.get('bazi:b6:qiongtong_arbiter');
  const a1 = byId.get('astrology:a1:chart');
  const klineLite = projectBaziKline(graph, { mode: 'lite' });
  const klineFull = projectBaziKline(graph, { mode: 'full' });
  const mingPalace = graph.nodes.find(
    (n) => n.kind === 'ziwei_palace' && n.payload.name === '命宫',
  );
  const sunNode = graph.nodes.find((n) => n.nodeId === 'astrology:body:sun');
  const moonNode = graph.nodes.find((n) => n.nodeId === 'astrology:body:moon');
  return {
    caseId: spec.caseId,
    input: { gender: spec.gender, time: spec.time },
    graphHash: graph.graphHash,
    ragSignatureHash: graph.ragSignature.signatureHash,
    activeSystems: graph.activeSystems,
    nodeCount: graph.nodes.length,
    edgeCount: graph.edges.length,
    keyDto: {
      bazi: {
        pillars: {
          year: `${b1.pillars.year.stemCode}_${b1.pillars.year.branchCode}`,
          month: `${b1.pillars.month.stemCode}_${b1.pillars.month.branchCode}`,
          day: `${b1.pillars.day.stemCode}_${b1.pillars.day.branchCode}`,
          hour: b1.pillars.hour
            ? `${b1.pillars.hour.stemCode}_${b1.pillars.hour.branchCode}`
            : null,
        },
        patternCode: b5.patternCode,
        patternStatus: b5.status,
        qiongtongGridKey: b6.qiongtongGridKey,
        primaryUsefulElement: b6.primaryUsefulElement,
        tabooElements: b6.tabooElements,
      },
      kline: {
        barsCount: klineLite.annualBars.length,
        age0CloseLite: klineLite.annualBars[0].close,
        age0CloseFull: klineFull.annualBars[0].close,
        age30CloseLite: klineLite.annualBars[30].close,
      },
      ziwei: {
        mingPalaceIndex: mingPalace ? mingPalace.payload.index : null,
        mingPalaceStem: mingPalace ? mingPalace.payload.stem : null,
        flyingSihuaEdgeCount: graph.edges.filter((e) => e.relationType === 'SIHUA_FLY').length,
      },
      astrology: {
        ascDeg: Number(a1.angles.asc.toFixed(4)),
        mcDeg: Number(a1.angles.mc.toFixed(4)),
        sunLonDeg: sunNode ? Number(sunNode.payload.longitude.toFixed(4)) : null,
        moonLonDeg: moonNode ? Number(moonNode.payload.longitude.toFixed(4)) : null,
        effectiveHouseSystem: a1.effectiveHouseSystem,
      },
    },
  };
}

const built = SINGLE_CASES.map((spec) => ({ spec, graph: buildTriSystemGraph(spec) }));
const singles = built.map(({ spec, graph }) => summarizeSingle(spec, graph));

const left = built[0];
const right = built[1];
const syn = projectMultiSystemSynastry(left.graph, right.graph, 'romance');

const baseline = {
  schemaVersion: '1.0',
  description:
    'Clean cross-end baseline fixture: 5 single-person tri-system graphs + 1 dual-person tri-system synastry.',
  singles,
  triSystemSynastry: {
    pairId: `${left.spec.caseId}__x__${right.spec.caseId}`,
    mode: syn.mode,
    leftGraphHash: syn.leftGraphHash,
    rightGraphHash: syn.rightGraphHash,
    bazi: syn.bazi
      ? {
          totalScore: syn.bazi.totalScore,
          anchoredToB6Pair: syn.bazi.anchoredToB6Pair,
          breakdown: syn.bazi.breakdown,
          dayPillarSignals: syn.bazi.dayPillarSignals,
          summaryStats: syn.bazi.summaryStats,
        }
      : null,
    ziwei: syn.ziwei,
    astrology: syn.astrology,
  },
};

mkdirSync(resolve(ROOT, 'tasks/audit'), { recursive: true });
const outPath = resolve(ROOT, 'tasks/audit/cross-end-baseline.json');
writeFileSync(outPath, JSON.stringify(baseline, null, 2) + '\n');
console.log(`Exported cross-end baseline (${singles.length} singles + 1 tri-system synastry): ${outPath}`);

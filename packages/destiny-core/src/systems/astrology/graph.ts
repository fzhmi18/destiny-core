import { DestinyValidationError } from '../../types/errors.js';
import type { DagStepDefinition, GraphEdge, GraphNode } from '../../graph/index.js';
import type { CanonicalTimeContext } from '../../kernel/index.js';
import type { ThemeDomain } from '../../types/index.js';
import { computeAstrologyChart, houseOf, type AstrologyChart } from './adapter.js';
import { computeAspects, detectAspectPatterns } from './aspects.js';
import { lillyDignityScore, LILLY_HOUSE_STRENGTH, TRADITIONAL_RULERS } from './dignities.js';
import { DEFAULT_ASTROLOGY_PROFILE, mod360, type AstrologyRuleProfile } from './profile.js';
import { ASTROLOGY_HOUSE_DOMAINS, diagnoseAstrologyStatic } from './static.js';
const bodyId = (name: string) => `astrology:body:${name}`;
function node(
  nodeId: string,
  kind: string,
  payload: Record<string, unknown>,
  dependsOn: readonly string[] = [],
): GraphNode {
  return {
    nodeId,
    systemId: 'astrology',
    kind,
    payload,
    dependsOn,
    confidence: 'derived',
    themeTags: [],
    ruleRefs: [
      {
        ruleId: kind,
        canonSourceId: astrologySource(kind),
        sectionCode: kind,
        schoolTag: 'configured',
      },
    ],
    clauseKeys: [`astrology:${kind}`],
  };
}
function astrologySource(kind: string): string {
  if (kind === 'astrology_body' || kind === 'astrology_chart')
    return 'astronomy-engine-2.1.19+caelus-0.26.0';
  if (kind === 'astrology_scores') return 'lilly-1647-p104-p115';
  return kind === 'astrology_patterns'
    ? 'project-geometric-patterns'
    : 'configured-astrology-geometry';
}
function edge(
  relationType: string,
  source: string,
  target: string,
  metadata: GraphEdge['metadata'] = {},
): GraphEdge {
  return {
    edgeId: `astrology:${relationType}:${source}:${target}:${String(metadata.aspect ?? '')}`,
    systemId: 'astrology',
    relationType,
    sourceNodeId: source,
    targetNodeId: target,
    participantNodeIds: [source, target],
    state: 'ACTIVE',
    confidence: 'derived',
    weight: 1,
    metadata,
    ruleRefs: [],
    clauseKeys: [`astrology:${relationType.toLowerCase()}`],
  };
}
function ruler(sign: number, profile: AstrologyRuleProfile): string {
  const modern: Readonly<Record<number, string>> = { 7: 'pluto', 10: 'uranus', 11: 'neptune' };
  return (
    (profile.school === 'modern' ? modern[sign] : undefined) ?? (TRADITIONAL_RULERS[sign] as string)
  );
}
export function dispositorGraph(chart: AstrologyChart) {
  const entries = Object.entries(chart.bodies).filter(
    ([name]) => !['north_node', 'south_node', 'lilith', 'chiron'].includes(name),
  );
  const mapping = Object.fromEntries(
    entries.map(([name, body]) => [name, ruler(body.sign, chart.profile)]),
  );
  const chains = entries.map(([name]) => {
    const chain: string[] = [];
    let current = name;
    while (!chain.includes(current)) {
      chain.push(current);
      current = mapping[current] as string;
    }
    const cycle = chain.slice(chain.indexOf(current));
    return { planet: name, chain, cycle, finalDispositor: cycle.length === 1 ? current : null };
  });
  return {
    mapping,
    chains,
    finalDispositors: [
      ...new Set(chains.flatMap((c) => (c.finalDispositor ? [c.finalDispositor] : []))),
    ],
  };
}
function housesAndRulers(chart: AstrologyChart) {
  const dispositor = dispositorGraph(chart);
  const houseNodes = chart.cusps.map((cusp, i) => {
    const next = chart.cusps[(i + 1) % 12] as number;
    const intercepted = Array.from({ length: 12 }, (_, sign) => sign).filter((sign) => {
      const offset = mod360(sign * 30 - cusp);
      return offset > 0 && offset + 30 < mod360(next - cusp) + 1e-9;
    });
    const lord = ruler(Math.floor(cusp / 30), chart.profile);
    return {
      ...node(
        `astrology:house:${i + 1}`,
        'astrology_house',
        {
          house: i + 1,
          cusp,
          ruler: lord,
          rulerHouse: chart.bodies[lord]?.house ?? null,
          interceptedSigns: intercepted,
        },
        ['astrology:a1:chart', bodyId(lord)],
      ),
      themeTags: [ASTROLOGY_HOUSE_DOMAINS[i] as ThemeDomain],
    };
  });
  const edges = Object.entries(dispositor.mapping).map(([planet, lord]) =>
    edge('DISPOSITOR', bodyId(planet), bodyId(lord)),
  );
  for (const [a, b] of Object.entries(dispositor.mapping)) {
    edges.push(edge('RECEIVES_DOMICILE', bodyId(b), bodyId(a)));
    if (a !== b && dispositor.mapping[b] === a)
      edges.push(edge('MUTUAL_RECEPTION', bodyId(a), bodyId(b)));
  }
  return {
    nodes: [
      ...houseNodes,
      node(
        'astrology:a2:dispositors',
        'astrology_dispositors',
        { ...dispositor },
        Object.keys(dispositor.mapping).map(bodyId),
      ),
    ],
    edges,
  };
}
function chartScores(chart: AstrologyChart) {
  const planets = Object.entries(chart.bodies).filter(
    ([name]) => !['north_node', 'south_node', 'lilith', 'chiron'].includes(name),
  );
  return {
    sect: chart.dayChart ? 'day' : 'night',
    elements: Array.from(
      { length: 4 },
      (_, index) => planets.filter(([, b]) => b.sign % 4 === index).length,
    ),
    modalities: Array.from(
      { length: 3 },
      (_, index) => planets.filter(([, b]) => b.sign % 3 === index).length,
    ),
    dignities: planets.map(([name, b]) => ({
      ...lillyDignityScore(name, b.longitude, chart.dayChart),
      houseStrength: LILLY_HOUSE_STRENGTH[b.house - 1] ?? 0,
    })),
    fortuneHouse: houseOf(chart.fortune, chart.cusps),
    diagnostics: diagnoseAstrologyStatic(chart),
  };
}
export function buildAstrologySteps(
  time: CanonicalTimeContext,
  profile: AstrologyRuleProfile = DEFAULT_ASTROLOGY_PROFILE,
): DagStepDefinition[] {
  if (!time.hourKnown)
    throw new DestinyValidationError(
      'ERR_UNKNOWN_HOUR',
      'Astrology houses require a known birth hour.',
    );
  const chart = computeAstrologyChart(
    time.utcEpochMs,
    time.observer.latitudeDeg,
    time.observer.longitudeDeg,
    profile,
  );
  const aspects = computeAspects(chart);
  return [
    {
      stepId: 'astrology:A1',
      systemId: 'astrology',
      phaseLabel: 'A1 Ephemeris and angles',
      dependsOnSteps: ['01_kernel_pillars_and_relations'],
      execute: () => ({
        nodes: buildA1Nodes(chart),
      }),
    },
    {
      stepId: 'astrology:A2',
      systemId: 'astrology',
      phaseLabel: 'A2 Houses and dispositors',
      dependsOnSteps: ['astrology:A1'],
      execute: () => housesAndRulers(chart),
    },
    {
      stepId: 'astrology:A3',
      systemId: 'astrology',
      phaseLabel: 'A3 Aspect topology',
      dependsOnSteps: ['astrology:A2'],
      execute: () => ({
        nodes: [
          node(
            'astrology:a3:patterns',
            'astrology_patterns',
            { patterns: detectAspectPatterns(chart) },
            Object.keys(chart.bodies).map(bodyId),
          ),
        ],
        edges: aspects.map((a) =>
          edge('ASPECT', bodyId(a.a), bodyId(a.b), {
            aspect: a.aspect,
            angle: a.angle,
            errorDegrees: a.errorDegrees,
            phase: a.phase,
          }),
        ),
      }),
    },
    {
      stepId: 'astrology:A4',
      systemId: 'astrology',
      phaseLabel: 'A4 Sect and dignity ledger',
      dependsOnSteps: ['astrology:A3'],
      execute: () => ({
        nodes: [
          node(
            'astrology:a4:scores',
            'astrology_scores',
            chartScores(chart),
            Object.keys(chart.bodies).map(bodyId),
          ),
        ],
      }),
    },
  ];
}
function buildA1Nodes(chart: AstrologyChart): GraphNode[] {
  return [
    node(
      'astrology:a1:chart',
      'astrology_chart',
      {
        utcMs: chart.utcMs,
        angles: chart.angles,
        dayChart: chart.dayChart,
        fortune: chart.fortune,
        warnings: chart.warnings,
        profile: chart.profile,
        requestedHouseSystem: chart.requestedHouseSystem,
        effectiveHouseSystem: chart.effectiveHouseSystem,
      },
      ['kernel:time:canonical'],
    ),
    ...Object.entries(chart.bodies).map(([name, body]) =>
      node(bodyId(name), 'astrology_body', { name, ...body }, ['astrology:a1:chart']),
    ),
  ];
}

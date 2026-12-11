import type { GraphEdge, GraphNode } from 'destiny-core/graph';
import type { ConfidenceLevel, ThemeDomain } from 'destiny-core/types';
import type { QizhengChart } from './chart.js';
import type { QizhengRelationships } from './relationships.js';
import type { evaluateQizhengPatterns } from './evaluator.js';
import type { diagnoseQizheng } from './static.js';
import type { buildQizhengLimits } from './limits.js';
import type { sampleQizhengTransits } from './transits.js';
import type { QizhengInput } from './profile.js';

const id = (star: string) => `qizheng:star:${star}`;
function node(
  nodeId: string,
  kind: string,
  payload: Readonly<Record<string, unknown>>,
  dependsOn: readonly string[],
  confidence: ConfidenceLevel = 'heuristic',
  themeTags: readonly ThemeDomain[] = [],
): GraphNode {
  return {
    nodeId,
    kind,
    systemId: 'qizheng',
    payload,
    dependsOn,
    confidence,
    themeTags,
    ruleRefs: [],
    clauseKeys: [],
  };
}
export function buildQizhengGraph(
  chart: QizhengChart,
  relations: QizhengRelationships,
  patterns: ReturnType<typeof evaluateQizhengPatterns>,
  diagnostics: ReturnType<typeof diagnoseQizheng>,
  limits: ReturnType<typeof buildQizhengLimits>,
  transits: ReturnType<typeof sampleQizhengTransits>,
  input: QizhengInput,
) {
  const nodes = foundationNodes(chart);
  nodes.push(
    ...patterns.hits.map((h) => ({
      ...node(h.ruleId, 'qizheng_pattern_candidate', { ...h }, ['qizheng:QZ1']),
      ruleRefs: [h.ruleRef],
      clauseKeys: [h.clauseKey],
    })),
  );
  nodes.push(
    node('qizheng:QZ2', 'qizheng_relations_patterns', { ...relations, patterns }, [
      'qizheng:QZ1',
      ...patterns.hits.map((h) => h.ruleId),
    ]),
  );
  nodes.push(
    ...diagnostics.map((d) =>
      node(
        `qizheng:diagnosis:${d.id}`,
        'qizheng_diagnostic_factors',
        { ...d },
        ['qizheng:QZ1', 'qizheng:QZ2'],
        'heuristic',
        [d.theme],
      ),
    ),
  );
  const eventNodes = transitNodes(transits);
  nodes.push(...eventNodes);
  nodes.push(
    node('qizheng:QZ3', 'qizheng_diagnosis_limits', { diagnostics, limits, transits }, [
      'qizheng:QZ2',
      ...diagnostics.map((d) => `qizheng:diagnosis:${d.id}`),
      ...eventNodes.map((n) => n.nodeId),
    ]),
  );
  nodes.push(
    node(
      'qizheng:QZ4',
      'qizheng_workbench',
      {
        profile: chart.profile,
        input,
        pendingCollation: [
          ...chart.pendingCollation,
          ...relations.pendingCollation,
          ...chart.spirits.pendingCollation,
          ...patterns.audit.filter((r) => r.matched === null).map((r) => r.ruleId),
          'dongwei_entry_age_historical_variants',
          'zhuluo_historical_variants',
          'xiaoxian_historical_variants',
          'landing_interpretation_prose',
          'life_degree_subhour_interpolation',
        ],
        patternAudit: patterns.audit,
        astronomyFrame: 'apparent_geocentric_ecliptic_of_date',
        ziqiFormula: 'normalize(anchorLongitudeDeg + elapsedUtcDays * 360 / periodDays)',
        unavailableValuesAreNull: true,
      },
      ['qizheng:QZ1', 'qizheng:QZ2', 'qizheng:QZ3'],
    ),
  );
  return { nodes, edges: relationshipEdges(relations, transits) };
}
function relationshipEdges(
  relations: QizhengRelationships,
  transits: ReturnType<typeof sampleQizhengTransits>,
): GraphEdge[] {
  const edges: GraphEdge[] = relations.matrix.flatMap((r, i) =>
    r.labels.map((label) => ({
      edgeId: `qizheng:relation:${i}:${label}`,
      systemId: 'qizheng' as const,
      relationType: `QIZHENG_${label.toUpperCase()}`,
      sourceNodeId: id(r.source),
      targetNodeId: id(r.target),
      participantNodeIds: [id(r.source), id(r.target)],
      state: 'ACTIVE' as const,
      confidence: 'heuristic' as const,
      weight: 1,
      metadata: { anchor: r.anchor, interaction: r.interaction },
      ruleRefs: [],
      clauseKeys: ['qizheng:relations.en_yong_chou_nan'],
    })),
  );
  edges.push(
    ...relations.geometry.map((r, i) => ({
      edgeId: `qizheng:geometry:${i}`,
      systemId: 'qizheng' as const,
      relationType: `QIZHENG_${r.relation.toUpperCase()}`,
      sourceNodeId: id(r.source),
      targetNodeId: id(r.target),
      participantNodeIds: [id(r.source), id(r.target)],
      state: 'ACTIVE' as const,
      confidence: 'derived' as const,
      weight: 1,
      metadata: { separationDeg: r.separationDeg },
      ruleRefs: [],
      clauseKeys: ['qizheng:geometry.contacts'] as const,
    })),
  );
  edges.push(
    ...(transits?.events ?? []).map((event, i) => ({
      edgeId: `qizheng:transit:${i}`,
      systemId: 'qizheng' as const,
      relationType: `QIZHENG_TRANSIT_${event.kind.toUpperCase()}`,
      sourceNodeId: id(event.star),
      targetNodeId: `qizheng:event:${i}`,
      participantNodeIds: [id(event.star), `qizheng:event:${i}`],
      state: 'ACTIVE' as const,
      confidence: 'heuristic' as const,
      weight: 1,
      metadata: {
        utcMs: event.utcMs,
        core: event.relation.core,
        calibrationStatus: event.calibrationStatus,
      },
      ruleRefs: [],
      clauseKeys: ['qizheng:geometry.contacts'] as const,
    })),
  );
  return edges;
}

function transitNodes(transits: ReturnType<typeof sampleQizhengTransits>): GraphNode[] {
  return (transits?.events ?? []).map((event, i) =>
    node(
      `qizheng:event:${i}`,
      'qizheng_transit_contact',
      { ...event, temporal: { startUtcMs: event.utcMs, endUtcMs: event.utcMs + 1000 } },
      ['qizheng:QZ1', 'qizheng:QZ2'],
      'heuristic',
      ['risk_challenge'],
    ),
  );
}

function foundationNodes(chart: QizhengChart): GraphNode[] {
  const nodes: GraphNode[] = [
    {
      ...node(
        'qizheng:QZ1',
        'qizheng_foundation',
        { ...chart },
        ['kernel:time:canonical'],
        'derived',
      ),
      ruleRefs: [
        {
          ruleId: 'qizheng.astronomy.v1',
          canonSourceId: 'astronomy-engine-2.1.19',
          sectionCode: 'GeoVector+GeoMoonState+ECT',
          schoolTag: 'explicit_lunar_policies',
        },
        ...chart.huayao.map((h) => h.ruleRef),
      ],
      clauseKeys: [
        'qizheng:baseline.mansions',
        'qizheng:baseline.ziqi',
        ...chart.huayao.map((h) => `qizheng:huayao.${h.stemIndex}.${h.role}` as const),
      ],
    },
  ];
  nodes.push(
    ...chart.stars.map((s) => ({
      ...node(id(s.star), 'qizheng_body', { ...s }, ['qizheng:QZ1'], 'derived'),
      clauseKeys: [
        ...(s.palaceIndex === null
          ? []
          : [`qizheng:placement.${s.star}.${chart.palaces[s.palaceIndex]?.code}` as const]),
        ...(s.mansion ? [`qizheng:mansion.${s.star}.${s.mansion.code}` as const] : []),
      ],
    })),
  );
  return nodes;
}

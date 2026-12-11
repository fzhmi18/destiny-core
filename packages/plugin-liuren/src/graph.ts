import type { GraphEdge, GraphNode } from 'destiny-core/graph';
import type { SystemExecutionContext } from 'destiny-core/plugin';
import type { ClauseKey, ConfidenceLevel, RuleRef } from 'destiny-core/types';
import type { LiurenFoundation } from './casting.js';
import type { LiurenRuleEvaluation } from './evaluator.js';
import type { evaluateRelationships } from './relationships.js';
import type { TimingCandidate } from './timing.js';
import { getBranchMeta } from 'destiny-core/primitives';

function node(
  id: string,
  kind: string,
  payload: Readonly<Record<string, unknown>>,
  dependsOn: readonly string[],
  confidence: ConfidenceLevel,
  refs: readonly RuleRef[] = [],
  keys: readonly ClauseKey[] = [],
): GraphNode {
  return {
    nodeId: id,
    systemId: 'liuren',
    kind,
    confidence,
    dependsOn,
    themeTags: [],
    payload,
    ruleRefs: refs,
    clauseKeys: keys,
  };
}
function reference(ruleId: string, sectionCode: string): RuleRef {
  return {
    ruleId,
    canonSourceId: 'liuren_daquan',
    sectionCode,
    schoolTag: 'liuren_explicit_profile',
  };
}
export function buildLiurenGraph(
  ctx: SystemExecutionContext,
  f: LiurenFoundation,
  rules: LiurenRuleEvaluation,
  relationships: ReturnType<typeof evaluateRelationships>,
  timing: readonly TimingCandidate[],
) {
  const nodes: GraphNode[] = [
    node(
      'liuren:LR1',
      'liuren_foundation',
      { ...f },
      ['kernel:time:canonical', 'kernel:pillar:day'],
      ctx.timeContext.timeConfidence,
      [reference('liuren.nine_zongmen.v1', 'daquan.1.nine_zongmen')],
      [
        `liuren:method.${f.chart.transmission.method}`,
        ...f.branches.map(
          (b) => `liuren:general.${b.general}.${getBranchMeta(b.branch).code}` as const,
        ),
      ],
    ),
  ];
  nodes.push(...buildRuleNodes(rules));
  nodes.push(
    node(
      'liuren:LR2',
      'liuren_patterns_bifa',
      { ...rules },
      ['liuren:LR1', ...rules.hits.map((h) => h.ruleId)],
      'heuristic',
    ),
  );
  for (const role of relationships.roles)
    nodes.push(
      node(`liuren:role:${role.role}`, 'liuren_role', { ...role }, ['liuren:LR1'], 'derived'),
    );
  const edges = buildRelationshipEdges(relationships);
  nodes.push(
    node(
      'liuren:LR3',
      'liuren_domain_timing',
      { ...relationships, timing },
      ['liuren:LR2', ...relationships.roles.map((r) => `liuren:role:${r.role}`)],
      'heuristic',
      [],
      ['liuren:timing.candidates'],
    ),
  );
  nodes.push(
    node(
      'liuren:LR4',
      'liuren_workbench',
      {
        shehai: f.chart.transmission.shehai,
        hitNodeIds: rules.hits.map((h) => h.ruleId),
        profile: f.chart.profile,
        bifaCoverage: {
          total: rules.bifaAudit.length,
          contextRequired: rules.bifaAudit.filter(
            (r) => r.status === 'context_required' || r.status === 'missing_context',
          ).length,
        },
        timingConfidence: 'heuristic',
        lifeAvailable: f.life !== null,
      },
      ['liuren:LR1', 'liuren:LR2', 'liuren:LR3'],
      'heuristic',
    ),
  );
  return { nodes, edges };
}
function buildRuleNodes(rules: LiurenRuleEvaluation): GraphNode[] {
  return rules.hits.map((hit) =>
    node(
      hit.ruleId,
      'liuren_rule_evidence',
      { ...hit.evidence, matched: true },
      ['liuren:LR1'],
      'heuristic',
      [reference(hit.ruleId, hit.sourceSection)],
      [hit.clauseKey],
    ),
  );
}

function buildRelationshipEdges(
  relationships: ReturnType<typeof evaluateRelationships>,
): GraphEdge[] {
  return relationships.relations.map((r) => {
    const sourceNodeId = `liuren:role:${r.source}`;
    const targetNodeId = `liuren:role:${r.target}`;
    return {
      edgeId: `liuren:relation:${r.source}:${r.target}`,
      systemId: 'liuren',
      relationType: `LIUREN_${r.interaction.toUpperCase()}`,
      sourceNodeId,
      targetNodeId,
      participantNodeIds: [sourceNodeId, targetNodeId],
      state: 'ACTIVE',
      confidence: 'derived',
      weight: 1,
      metadata: { sourceRole: r.source, targetRole: r.target },
      ruleRefs: [reference('liuren.host_guest.v1', 'daquan.11.host_guest')],
      clauseKeys: ['liuren:host_guest.network'],
    };
  });
}

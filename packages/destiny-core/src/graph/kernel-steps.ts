import type { CanonicalTimeContext } from '../kernel/index.js';
import {
  evaluatePillarRelations,
  getBranchMeta,
  getNayinForGanzhi,
  getStemMeta,
  getXunkongBranches,
  type EvaluatedRelationEdge,
  type PositionedPillarSlot,
} from '../primitives/index.js';
import type { ObservabilityLimitation, RuleRef } from '../types/index.js';
import type { DagStepDefinition, DagStepOutput } from './dag-executor.js';
import type { DagExecutionMode, GraphEdge, GraphNode } from './types.js';

const KERNEL_RULE_REF: RuleRef = {
  ruleId: 'kernel.astronomy_ganzhi.v1',
  canonSourceId: 'xieji_bianfang_shu',
  sectionCode: 'juan_01',
  schoolTag: 'astronomical_orthodox',
};

const RELATION_RULE_REF: RuleRef = {
  ruleId: 'primitives.ganzhi_relations.v1',
  canonSourceId: 'yuanhai_ziping',
  sectionCode: 'juan_01',
  schoolTag: 'ziping_standard',
};

function createRootTimeNodeStep(
  timeCtx: CanonicalTimeContext,
  refs: readonly RuleRef[],
): DagStepDefinition {
  return {
    stepId: '00_kernel_time',
    systemId: 'kernel',
    phaseLabel: 'L0 Canonical Spatiotemporal Resolution',
    execute(): DagStepOutput {
      const firstAlert = timeCtx.boundaryAlerts[0];
      const limitations: ObservabilityLimitation[] = firstAlert
        ? [
            {
              code: 'BIRTH_TIME_BOUNDARY_SENSITIVE',
              systemId: 'kernel',
              affectedNodeIds: ['kernel:time:canonical'],
              severity: 'warning',
              clauseKey: firstAlert.alternativeEffectSummaryKey,
            },
          ]
        : [];

      const rootNode: GraphNode = {
        nodeId: 'kernel:time:canonical',
        systemId: 'kernel',
        kind: 'canonical_time',
        confidence: timeCtx.timeConfidence,
        dependsOn: [],
        themeTags: [],
        payload: {
          utcEpochMs: timeCtx.utcEpochMs,
          solarApparentLongitudeDeg: Number(
            timeCtx.solarTerms.solarApparentLongitudeDeg.toFixed(6),
          ),
          yuejiangBranchIndex: timeCtx.solarTerms.yuejiangBranchIndex,
          currentTermCode: timeCtx.solarTerms.currentTerm.code,
          daysSinceMonthJie: Number(timeCtx.solarTerms.daysSinceMonthJie.toFixed(6)),
          isDaytime: timeCtx.diurnal.isDaytime,
          polarStatus: timeCtx.diurnal.polarStatus,
          trueSolarApplied: timeCtx.trueSolarAudit.applied,
        },
        ruleRefs: refs,
        clauseKeys: timeCtx.auditClauseKeys,
      };
      return {
        nodes: [rootNode],
        limitations,
        discreteTokens: [`term:${timeCtx.solarTerms.currentTerm.code}`],
      };
    },
  };
}

function mapEvaluatedEdgeToGraphEdge(
  ev: EvaluatedRelationEdge,
  timeCtx: CanonicalTimeContext,
  relRefs: readonly RuleRef[],
): GraphEdge {
  const firstId = ev.participantSlotIds[0] ?? 'kernel:time:canonical';
  const lastId = ev.participantSlotIds[ev.participantSlotIds.length - 1] ?? 'kernel:time:canonical';
  const weight = ev.distance === 'ADJACENT' ? 1 : ev.distance === 'SEPARATED' ? 0.65 : 0.35;
  return {
    edgeId: ev.edgeId,
    systemId: 'kernel',
    relationType: ev.relationType,
    sourceNodeId: firstId,
    targetNodeId: lastId,
    participantNodeIds: ev.participantSlotIds,
    state: ev.state,
    confidence: timeCtx.timeConfidence,
    weight,
    metadata: {
      distance: ev.distance,
      maxStepSpan: ev.maxStepSpan,
      ...(ev.targetWuxing !== undefined ? { targetWuxing: ev.targetWuxing } : {}),
      ...(ev.subKind !== undefined ? { subKind: ev.subKind } : {}),
    },
    ruleRefs: relRefs,
    clauseKeys: [`primitives:relation.${ev.relationType.toLowerCase()}`],
  };
}

function createPillarsAndRelationsStep(
  timeCtx: CanonicalTimeContext,
  refs: readonly RuleRef[],
  relRefs: readonly RuleRef[],
): DagStepDefinition {
  return {
    stepId: '01_kernel_pillars_and_relations',
    systemId: 'kernel',
    phaseLabel: 'L0/L1 Pillars & Ganzhi Relational Algebra',
    dependsOnSteps: ['00_kernel_time'],
    execute(): DagStepOutput {
      const entries = [
        { slotKey: 'year' as const, pos: 0, ...timeCtx.pillars.year },
        { slotKey: 'month' as const, pos: 1, ...timeCtx.pillars.month },
        { slotKey: 'day' as const, pos: 2, ...timeCtx.pillars.day },
        ...(timeCtx.pillars.hour
          ? [{ slotKey: 'hour' as const, pos: 3, ...timeCtx.pillars.hour }]
          : []),
      ];

      const nodes: GraphNode[] = [];
      const slots: PositionedPillarSlot[] = [];
      const tokens: string[] = [];

      for (const e of entries) {
        const nodeId = `kernel:pillar:${e.slotKey}`;
        const stem = getStemMeta(e.stemIndex);
        const branch = getBranchMeta(e.branchIndex);
        const isDayOrHour = e.slotKey === 'hour' || e.slotKey === 'day';
        nodes.push({
          nodeId,
          systemId: 'kernel',
          kind: 'ganzhi_pillar',
          confidence: isDayOrHour ? timeCtx.timeConfidence : 'exact',
          dependsOn: ['kernel:time:canonical'],
          themeTags: [],
          payload: {
            slot: e.slotKey,
            positionIndex: e.pos,
            ganzhiIndex: e.ganzhiIndex,
            stemIndex: e.stemIndex,
            stemCode: stem.code,
            branchIndex: e.branchIndex,
            branchCode: branch.code,
            nayinCode: getNayinForGanzhi(e.ganzhiIndex).code,
            xunkongBranches: getXunkongBranches(e.ganzhiIndex),
          },
          ruleRefs: refs,
          clauseKeys: [`primitives:pillar.${e.slotKey}`],
        });
        slots.push({
          slotId: nodeId,
          positionIndex: e.pos,
          stemIndex: e.stemIndex,
          branchIndex: e.branchIndex,
        });
        tokens.push(`pillar:${e.slotKey}:${stem.code}_${branch.code}`);
      }

      const evaluated = evaluatePillarRelations({
        slots,
        monthBranchIndex: timeCtx.pillars.month.branchIndex,
      });
      const edges = evaluated.map((ev) => mapEvaluatedEdgeToGraphEdge(ev, timeCtx, relRefs));
      for (const ed of edges) {
        tokens.push(`rel:${ed.relationType.toLowerCase()}:${ed.state.toLowerCase()}`);
      }
      return { nodes, edges, discreteTokens: tokens };
    },
  };
}

export function buildKernelBaselineSteps(
  timeCtx: CanonicalTimeContext,
  mode: DagExecutionMode,
): readonly DagStepDefinition[] {
  const refs = mode === 'full' ? [KERNEL_RULE_REF] : [];
  const relRefs = mode === 'full' ? [RELATION_RULE_REF] : [];
  return [
    createRootTimeNodeStep(timeCtx, refs),
    createPillarsAndRelationsStep(timeCtx, refs, relRefs),
  ];
}

import type { GraphEdge, GraphNode } from '../../graph/types.js';
import type { SystemExecutionContext } from '../../plugin/index.js';
import type { ConfidenceLevel, RuleRef } from '../../types/index.js';
import { compileNatalDynamicContext, evaluateAnnualDynamicLuck } from './dynamic/index.js';
import { SILING_RULE_REFS } from './registries/siling.registry.js';
import { STATIC_DIAGNOSTIC_RULE_REF } from './registries/static-diagnostics.registry.js';
import { ZIPING_PATTERN_REGISTRY } from './registries/ziping-patterns.registry.js';
import type { BaziStaticDiagnosticsBundle } from './static/index.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationsZuogongPayload,
  B4StrengthPayload,
  B5PatternPayload,
  B6UsefulGodPayload,
  B7ShenshaPayload,
  BaziPillarSlot,
  BaziSystemInput,
  BaziSystemOptions,
} from './types.js';

const B1_RULE_REF: RuleRef = {
  ruleId: 'bazi.natal_palaces_dayun.v1',
  canonSourceId: 'sanming_tonghui',
  sectionCode: 'juan_01_taimingshen',
  schoolTag: 'ziping_orthodox',
};

export const B3_RULE_REF: RuleRef = {
  ruleId: 'bazi.relations_zuogong_vaults.v1',
  canonSourceId: 'yuanhai_ziping',
  sectionCode: 'juan_02_hechong_muku',
  schoolTag: 'ziping_zuogong',
};

const B4_RULE_REF: RuleRef = {
  ruleId: 'bazi.quantitative_strength_ledger.v1',
  canonSourceId: 'ditiansui_zhengyi',
  sectionCode: 'tonggen_deling',
  schoolTag: 'quantitative_balance',
};

const STATIC_ID_MAP: Readonly<Record<string, string>> = {
  personality_talent: 'bazi:static:personality',
  career_wealth: 'bazi:static:career_wealth',
  marriage_relationship: 'bazi:static:marriage',
  six_relatives_social: 'bazi:static:relatives',
  health_constitution: 'bazi:static:health',
  academic_mobility: 'bazi:static:academic_mobility',
};

export function mapB3AndZuogongEdges(
  b3: B3RelationsZuogongPayload,
  conf: ConfidenceLevel,
): GraphEdge[] {
  const slotToKernel = (s: BaziPillarSlot): string => `kernel:pillar:${s}`;
  const relEdges: GraphEdge[] = b3.relations.map((r) => {
    const first = r.participantSlots[0] ?? 'day';
    const last = r.participantSlots[r.participantSlots.length - 1] ?? 'day';
    const weight = r.distance === 'ADJACENT' ? 1 : r.distance === 'SEPARATED' ? 0.65 : 0.35;
    return {
      edgeId: r.edgeId,
      systemId: 'bazi',
      relationType: `BAZI_${r.relationType}`,
      sourceNodeId: slotToKernel(first),
      targetNodeId: slotToKernel(last),
      participantNodeIds: r.participantSlots.map(slotToKernel),
      state: r.state,
      confidence: conf,
      weight,
      metadata: {
        distance: r.distance,
        transformationMet: r.transformationMet,
        ...(r.targetWuxing !== undefined ? { targetWuxing: r.targetWuxing } : {}),
      },
      ruleRefs: [B3_RULE_REF],
      clauseKeys: [`bazi:relation.${r.relationType.toLowerCase()}`],
    };
  });

  const zgEdges: GraphEdge[] = b3.zuogongPaths.map((z) => ({
    edgeId: `bazi:${z.pathId}`,
    systemId: 'bazi',
    relationType: 'BAZI_ZUOGONG_PATH',
    sourceNodeId: slotToKernel(z.actorSlot),
    targetNodeId: slotToKernel(z.targetSlot),
    participantNodeIds: [slotToKernel(z.actorSlot), slotToKernel(z.targetSlot)],
    state: 'ACTIVE',
    confidence: 'derived',
    weight: z.efficiency,
    metadata: { mode: z.mode, actorCamp: z.actorCamp, targetCamp: z.targetCamp },
    ruleRefs: [B3_RULE_REF],
    clauseKeys: [z.clauseKey],
  }));

  return [...relEdges, ...zgEdges];
}

function buildB1ToB4Nodes(
  b1: B1NatalChartPayload,
  b2: B2ShishenSilingPayload,
  b3: B3RelationsZuogongPayload,
  b4: B4StrengthPayload,
  baseConf: ConfidenceLevel,
  options: BaziSystemOptions,
): GraphNode[] {
  const kernelDeps = [
    'kernel:time:canonical',
    'kernel:pillar:year',
    'kernel:pillar:month',
    'kernel:pillar:day',
    ...(b1.pillars.hour ? ['kernel:pillar:hour'] : []),
  ];
  return [
    {
      nodeId: 'bazi:b1:natal_chart',
      systemId: 'bazi',
      kind: 'bazi_natal_chart',
      confidence: baseConf,
      dependsOn: kernelDeps,
      themeTags: ['vitality_self'],
      payload: b1 as unknown as Readonly<Record<string, unknown>>,
      ruleRefs: [B1_RULE_REF],
      clauseKeys: [
        'bazi:natal.four_pillars_dayun',
        ...(b1.academicControversyClauseKey ? [b1.academicControversyClauseKey] : []),
      ],
    },
    {
      nodeId: 'bazi:b2:shishen_siling',
      systemId: 'bazi',
      kind: 'bazi_shishen_siling',
      confidence: baseConf,
      dependsOn: ['bazi:b1:natal_chart'],
      themeTags: ['vitality_self', 'intellect_creativity'],
      payload: b2 as unknown as Readonly<Record<string, unknown>>,
      ruleRefs: [SILING_RULE_REFS[options.silingSchool]],
      clauseKeys: [`bazi:siling.${options.silingSchool}`],
    },
    {
      nodeId: 'bazi:b3:relations_zuogong',
      systemId: 'bazi',
      kind: 'bazi_relations_zuogong',
      confidence: 'derived',
      dependsOn: ['bazi:b1:natal_chart', 'bazi:b2:shishen_siling'],
      themeTags: ['career_authority', 'wealth_resource'],
      payload: b3 as unknown as Readonly<Record<string, unknown>>,
      ruleRefs: [B3_RULE_REF],
      clauseKeys: ['bazi:relations.zuogong_matrix'],
    },
    {
      nodeId: 'bazi:b4:strength_ledger',
      systemId: 'bazi',
      kind: 'bazi_strength_ledger',
      confidence: 'derived',
      dependsOn: ['bazi:b1:natal_chart', 'bazi:b2:shishen_siling', 'bazi:b3:relations_zuogong'],
      themeTags: ['vitality_self'],
      payload: b4 as unknown as Readonly<Record<string, unknown>>,
      ruleRefs: [B4_RULE_REF],
      clauseKeys: [`bazi:strength.${b4.strengthBand}`],
    },
  ];
}

export function buildCoreAndStaticNodes(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b4: B4StrengthPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
  readonly b7: B7ShenshaPayload;
  readonly statics: BaziStaticDiagnosticsBundle;
  readonly baseConf: ConfidenceLevel;
  readonly options: BaziSystemOptions;
  readonly schoolTag: string;
}): GraphNode[] {
  const { b1, b2, b3, b4, b5, b6, b7, statics, baseConf, options, schoolTag } = params;
  const b5ToB7: GraphNode[] = [
    {
      nodeId: 'bazi:b5:ziping_pattern',
      systemId: 'bazi',
      kind: 'bazi_ziping_pattern',
      confidence: 'derived',
      dependsOn: ['bazi:b2:shishen_siling', 'bazi:b3:relations_zuogong', 'bazi:b4:strength_ledger'],
      themeTags: ['career_authority'],
      payload: b5 as unknown as Readonly<Record<string, unknown>>,
      ruleRefs: [ZIPING_PATTERN_REGISTRY[b5.patternCode].ruleRef],
      clauseKeys: b5.clauseKeys,
    },
    {
      nodeId: 'bazi:b6:qiongtong_arbiter',
      systemId: 'bazi',
      kind: 'bazi_qiongtong_arbiter',
      confidence: 'derived',
      dependsOn: [
        'bazi:b1:natal_chart',
        'bazi:b2:shishen_siling',
        'bazi:b4:strength_ledger',
        'bazi:b5:ziping_pattern',
      ],
      themeTags: ['vitality_self', 'career_authority', 'wealth_resource'],
      payload: b6 as unknown as Readonly<Record<string, unknown>>,
      ruleRefs: [
        {
          ruleId: `bazi.qiongtong.${b6.qiongtongGridKey}.v1`,
          canonSourceId: 'qiongtong_baojian',
          sectionCode: b6.qiongtongGridKey,
          schoolTag,
        },
      ],
      clauseKeys: b6.clauseKeys,
    },
    {
      nodeId: 'bazi:b7:shensha',
      systemId: 'bazi',
      kind: 'bazi_shensha',
      confidence: 'heuristic',
      dependsOn: ['bazi:b1:natal_chart', 'bazi:b6:qiongtong_arbiter'],
      themeTags: ['social_alliance', 'mobility_change'],
      payload: b7 as unknown as Readonly<Record<string, unknown>>,
      ruleRefs: b7.hits.slice(0, 6).map((h) => h.ruleRef),
      clauseKeys: ['bazi:shensha.overview', ...b7.hits.slice(0, 5).map((h) => h.clauseKey)],
    },
  ];

  const staticNodes: GraphNode[] = statics.allFindings.map((f) => ({
    nodeId: STATIC_ID_MAP[f.code] ?? `bazi:static:${f.code}`,
    systemId: 'bazi',
    kind: 'bazi_static_diagnostic',
    confidence: f.confidence,
    dependsOn: f.evidenceNodeIds,
    themeTags: [f.theme],
    payload: { score: f.score, ...f.details },
    ruleRefs: [STATIC_DIAGNOSTIC_RULE_REF],
    clauseKeys: f.clauseKeys,
  }));

  return [...buildB1ToB4Nodes(b1, b2, b3, b4, baseConf, options), ...b5ToB7, ...staticNodes];
}

export function appendTargetYearDynamicOutput(params: {
  readonly ctx: SystemExecutionContext;
  readonly input: BaziSystemInput;
  readonly options: BaziSystemOptions;
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
  readonly nodes: GraphNode[];
  readonly edges: GraphEdge[];
}): void {
  const { ctx, input, options, b1, b2, b3, b5, b6, nodes, edges } = params;
  if (input.targetYear === undefined) {
    return;
  }
  const birthYear = ctx.timeContext.effectiveSolarDate.year;
  const dynCtx = compileNatalDynamicContext({
    b1,
    b2,
    b3,
    b5,
    b6,
    birthGregorianYear: birthYear,
    cangganSchool: ctx.ruleProfile.primitives.cangganTable,
    dayunStemWeight: options.dayunStemWeight,
    transitionWindowYears: options.transitionWindowYears,
  });
  const dynEval = evaluateAnnualDynamicLuck(dynCtx, Math.max(0, input.targetYear - birthYear), {
    includeEventsAndWindows: true,
    ...(input.targetDayGanzhiIndex !== undefined
      ? { targetDayGanzhiIndex: input.targetDayGanzhiIndex }
      : {}),
    ...(input.targetHourGanzhiIndex !== undefined
      ? { targetHourGanzhiIndex: input.targetHourGanzhiIndex }
      : {}),
  });

  nodes.push({
    nodeId: 'bazi:dynamic:target_year',
    systemId: 'bazi',
    kind: 'bazi_dynamic_annual',
    confidence: 'heuristic',
    dependsOn: ['bazi:b1:natal_chart', 'bazi:b5:ziping_pattern', 'bazi:b6:qiongtong_arbiter'],
    themeTags: ['career_authority', 'wealth_resource', 'relationship_union', 'risk_challenge'],
    payload: dynEval as unknown as Readonly<Record<string, unknown>>,
    ruleRefs: [B3_RULE_REF],
    clauseKeys: ['bazi:dynamic.annual_hierarchy', ...dynEval.events.map((e) => e.clauseKey)],
  });

  for (const ev of dynEval.events) {
    const targetNode =
      ev.targetSlot && ev.targetSlot !== 'dayun'
        ? `kernel:pillar:${ev.targetSlot}`
        : 'bazi:b1:natal_chart';
    edges.push({
      edgeId: `bazi:${ev.eventId}`,
      systemId: 'bazi',
      relationType: ev.eventType,
      sourceNodeId: 'bazi:dynamic:target_year',
      targetNodeId: targetNode,
      participantNodeIds: ['bazi:dynamic:target_year', targetNode],
      state: 'ACTIVE',
      confidence: 'heuristic',
      weight: Math.abs(ev.deltaScore) / 10,
      metadata: { layer: ev.layer, polarity: ev.polarity, deltaScore: ev.deltaScore },
      ruleRefs: [B3_RULE_REF],
      clauseKeys: [ev.clauseKey],
    });
  }
}

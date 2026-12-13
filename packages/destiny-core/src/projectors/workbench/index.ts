import { executeDestinyDag } from '../../graph/dag-executor.js';
import { diffDestinyGraphs } from '../../graph/profile-diff.js';
import type { DestinyGraph, GraphDiff, GraphNode, RagFeatureSignature } from '../../graph/types.js';
import {
  deriveHourStemFromDayStem,
  ganzhiFromStemBranch,
  type CanonicalTimeContext,
  type CanonicalTimeInput,
  type TemporalAlignment,
} from '../../kernel/index.js';
import type { Wuxing } from '../../primitives/index.js';
import type { CrossSystemTension } from '../../synthesis/index.js';
import {
  baziPlugin,
  type B1NatalChartPayload,
  type B2ShishenSilingPayload,
  type B3RelationsZuogongPayload,
  type B4StrengthPayload,
  type B5PatternPayload,
  type B6UsefulGodPayload,
  type B7ShenshaPayload,
  type BaziGender,
  type BaziPatternCode,
  type DayMasterStrengthBand,
} from '../../systems/bazi/index.js';
import type {
  ClauseKey,
  ConfidenceLevel,
  ObservabilityLimitation,
  RuleProfile,
  RuleRef,
  SystemId,
  ThemeDomain,
} from '../../types/index.js';

export interface DeductionLedgerStep {
  readonly stepIndex: number;
  readonly systemId: SystemId | 'kernel' | 'synthesis';
  readonly phaseLabel: string;
  readonly producedNodeIds: readonly string[];
  readonly mutatedEdgeIds: readonly string[];
  readonly confidence: ConfidenceLevel;
  readonly ruleRefs: readonly RuleRef[];
  readonly clauseKeys: readonly ClauseKey[];
}

export interface ShichenRectificationCandidate {
  readonly hourBranchIndex: number;
  readonly isLateZiCandidate: boolean;
  readonly graphHash: string;
  readonly strengthBand?: DayMasterStrengthBand;
  readonly patternCode?: BaziPatternCode;
  readonly primaryUsefulElement?: Wuxing;
  readonly keyPatternClauseKeys: readonly ClauseKey[];
  readonly pastEventVerificationPrompts: readonly {
    readonly theme: ThemeDomain;
    readonly checkYearRange?: readonly [number, number];
    readonly indicatorClauseKey: ClauseKey;
    readonly evidenceNodeIds: readonly string[];
  }[];
}

export interface BaziMasterInspection {
  readonly b1Natal: B1NatalChartPayload;
  readonly b2SilingAndClimate: B2ShishenSilingPayload;
  readonly b3VaultsAndZuogong: B3RelationsZuogongPayload;
  readonly b4StrengthLedger: B4StrengthPayload;
  readonly b5PatternAudit: B5PatternPayload;
  readonly b6ArbiterMatrix: B6UsefulGodPayload;
  readonly b7Shensha: B7ShenshaPayload;
}

export interface MasterWorkbenchView {
  readonly phase3Inspections?: Partial<
    Record<'liuyao' | 'qimen' | 'meihua' | 'cards' | 'almanac' | 'fengshui', readonly GraphNode[]>
  >;
  readonly ziweiInspection?: readonly GraphNode[];
  readonly astrologyInspection?: readonly GraphNode[];
  readonly graphHash: string;
  readonly timeAudit: CanonicalTimeContext;
  readonly temporalAlignment?: TemporalAlignment;
  readonly ragSignature?: RagFeatureSignature;
  readonly deductionLedger: readonly DeductionLedgerStep[];
  readonly crossSystemTensions: readonly CrossSystemTension[];
  readonly overlayHitTrace: readonly {
    readonly customRuleId: string;
    readonly affectedIds: readonly string[];
  }[];
  readonly observabilityLimitations: readonly ObservabilityLimitation[];
  readonly baziInspection?: BaziMasterInspection;
  readonly schoolDiffs?: readonly GraphDiff[];
  readonly shichenRectification?: readonly ShichenRectificationCandidate[];
}

function extractBaziInspection(graph: DestinyGraph): BaziMasterInspection | undefined {
  const byId = new Map(graph.nodes.map((n) => [n.nodeId, n.payload]));
  const b1 = byId.get('bazi:b1:natal_chart') as unknown as B1NatalChartPayload | undefined;
  const b2 = byId.get('bazi:b2:shishen_siling') as unknown as B2ShishenSilingPayload | undefined;
  const b3 = byId.get('bazi:b3:relations_zuogong') as unknown as
    B3RelationsZuogongPayload | undefined;
  const b4 = byId.get('bazi:b4:strength_ledger') as unknown as B4StrengthPayload | undefined;
  const b5 = byId.get('bazi:b5:ziping_pattern') as unknown as B5PatternPayload | undefined;
  const b6 = byId.get('bazi:b6:qiongtong_arbiter') as unknown as B6UsefulGodPayload | undefined;
  const b7 = byId.get('bazi:b7:shensha') as unknown as B7ShenshaPayload | undefined;
  if (!b1 || !b2 || !b3 || !b4 || !b5 || !b6 || !b7) {
    return undefined;
  }
  return {
    b1Natal: b1,
    b2SilingAndClimate: b2,
    b3VaultsAndZuogong: b3,
    b4StrengthLedger: b4,
    b5PatternAudit: b5,
    b6ArbiterMatrix: b6,
    b7Shensha: b7,
  };
}

function buildTwelveShichenCandidates(params: {
  readonly baseGraph: DestinyGraph;
  readonly gender: BaziGender;
  readonly ruleProfile?: RuleProfile;
}): readonly ShichenRectificationCandidate[] {
  const tc = params.baseGraph.timeContext;
  const birthYear = tc.effectiveSolarDate.year;
  const slices =
    tc.candidateHourSlices.length > 0
      ? tc.candidateHourSlices
      : Array.from({ length: 12 }, (_, hb) => ({
          sliceIndex: hb,
          hourBranchIndex: hb,
          isLateZi: false,
          representativeUtcMs: tc.utcEpochMs,
          dayPillar: tc.pillars.day,
          hourPillar: ganzhiFromStemBranch(
            deriveHourStemFromDayStem(tc.pillars.day.stemIndex, hb),
            hb,
          ),
        }));

  return slices.map((sl) => {
    const synthTime: CanonicalTimeContext = Object.freeze({
      ...tc,
      hourKnown: true,
      pillars: { ...tc.pillars, day: sl.dayPillar, hour: sl.hourPillar },
    });
    const candGraph = executeDestinyDag({
      time: synthTime,
      mode: 'lite',
      ...(params.ruleProfile !== undefined ? { ruleProfile: params.ruleProfile } : {}),
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender: params.gender } },
    });
    const insp = extractBaziInspection(candGraph);
    const patternCode = insp?.b5PatternAudit.patternCode ?? 'zhengguan';
    const usefulWx = insp?.b6ArbiterMatrix.primaryUsefulElement ?? 'wood';

    return {
      hourBranchIndex: sl.hourBranchIndex,
      isLateZiCandidate: sl.isLateZi,
      graphHash: candGraph.graphHash,
      ...(insp ? { strengthBand: insp.b4StrengthLedger.strengthBand } : {}),
      patternCode,
      primaryUsefulElement: usefulWx,
      keyPatternClauseKeys: [
        `bazi:pattern.${patternCode}.formed`,
        `bazi:qiongtong.${insp?.b6ArbiterMatrix.qiongtongGridKey ?? 'jia_yin'}`,
      ],
      pastEventVerificationPrompts: [
        {
          theme: 'career_authority',
          checkYearRange: [birthYear + 22, birthYear + 32],
          indicatorClauseKey: `bazi:rectify.career_${patternCode}`,
          evidenceNodeIds: ['bazi:b5:ziping_pattern', 'bazi:b6:qiongtong_arbiter'],
        },
        {
          theme: 'relationship_union',
          checkYearRange: [birthYear + 24, birthYear + 35],
          indicatorClauseKey: `bazi:rectify.spouse_hour_${sl.hourBranchIndex}`,
          evidenceNodeIds: ['bazi:b1:natal_chart', 'bazi:static:marriage'],
        },
      ],
    };
  });
}

export interface ProjectMasterWorkbenchParams {
  readonly comparisonGraphs?: readonly DestinyGraph[];
  readonly graph: DestinyGraph;
  readonly timeInputForProfileCompare?: CanonicalTimeInput;
  readonly baseProfile?: RuleProfile;
  readonly comparisonProfiles?: readonly RuleProfile[];
  readonly include12ShichenRectification?: boolean;
  readonly temporalAlignment?: TemporalAlignment;
  readonly crossSystemTensions?: readonly CrossSystemTension[];
}

function computeSchoolComparisonDiffs(
  graph: DestinyGraph,
  gender: BaziGender,
  timeInput: CanonicalTimeInput | undefined,
  comparisonProfiles: readonly RuleProfile[] | undefined,
): readonly GraphDiff[] | undefined {
  if (!comparisonProfiles || comparisonProfiles.length === 0) {
    return undefined;
  }
  const timeSource = timeInput ?? graph.timeContext;
  return comparisonProfiles.map((altProfile) => {
    const altGraph = executeDestinyDag({
      time: timeSource,
      mode: graph.mode,
      ruleProfile: altProfile,
      plugins: [baziPlugin],
      systemInputs: { bazi: { gender } },
    });
    return diffDestinyGraphs(graph, altGraph);
  });
}

export function projectMasterWorkbench(params: ProjectMasterWorkbenchParams): MasterWorkbenchView {
  const { graph } = params;
  const baziInspection = extractBaziInspection(graph);
  const gender: BaziGender = baziInspection ? baziInspection.b1Natal.gender : 'male';
  const computedDiffs = computeSchoolComparisonDiffs(
    graph,
    gender,
    params.timeInputForProfileCompare,
    params.comparisonProfiles,
  );
  const schoolDiffs = mergeComparisonDiffs(graph, computedDiffs, params.comparisonGraphs);

  const shouldRectify = params.include12ShichenRectification ?? !graph.timeContext.hourKnown;
  const shichenRectification =
    shouldRectify && baziInspection
      ? buildTwelveShichenCandidates({
          baseGraph: graph,
          gender,
          ...(params.baseProfile !== undefined ? { ruleProfile: params.baseProfile } : {}),
        })
      : undefined;

  return {
    graphHash: graph.graphHash,
    phase3Inspections: Object.fromEntries(
      (['liuyao', 'qimen', 'meihua', 'cards', 'almanac', 'fengshui'] as const)
        .filter((system) => graph.activeSystems.includes(system))
        .map((system) => [system, graph.nodes.filter((n) => n.systemId === system)]),
    ),
    ...extractPhase2Inspections(graph),
    timeAudit: graph.timeContext,
    ...(params.temporalAlignment !== undefined
      ? { temporalAlignment: params.temporalAlignment }
      : {}),
    ragSignature: graph.ragSignature,
    deductionLedger: graph.deductionLedger,
    crossSystemTensions: params.crossSystemTensions ?? [],
    overlayHitTrace: graph.overlayHitTrace.map((o) => ({
      customRuleId: o.customRuleId,
      affectedIds: o.affectedIds,
    })),
    observabilityLimitations: graph.observabilityLimitations,
    ...(baziInspection !== undefined ? { baziInspection } : {}),
    ...(schoolDiffs !== undefined ? { schoolDiffs } : {}),
    ...(shichenRectification !== undefined ? { shichenRectification } : {}),
  };
}

function mergeComparisonDiffs(
  graph: DestinyGraph,
  computed: readonly GraphDiff[] | undefined,
  comparisons: readonly DestinyGraph[] | undefined,
): readonly GraphDiff[] {
  return [
    ...(computed ?? []),
    ...(comparisons ?? []).map((other) => diffDestinyGraphs(graph, other)),
  ];
}
function extractPhase2Inspections(graph: DestinyGraph) {
  return {
    ...(graph.activeSystems.includes('ziwei')
      ? { ziweiInspection: graph.nodes.filter((n) => n.systemId === 'ziwei') }
      : {}),
    ...(graph.activeSystems.includes('astrology')
      ? { astrologyInspection: graph.nodes.filter((n) => n.systemId === 'astrology') }
      : {}),
  };
}

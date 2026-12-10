import type { PillarIndices } from '../../kernel/index.js';
import type {
  CangganQiRole,
  ChangshengStageCode,
  EarthlyBranchCode,
  HeavenlyStemCode,
  PositionalDistance,
  ShishenCode,
  Wuxing,
} from '../../primitives/index.js';
import type {
  ClauseKey,
  ConfidenceLevel,
  EdgeLifecycleState,
  HemisphereMonthPolicy,
  RuleRef,
  SilingTableSchool,
  ThemeDomain,
} from '../../types/index.js';

export type BaziGender = 'male' | 'female';
export type BaziPillarSlot = 'year' | 'month' | 'day' | 'hour';
export type BaziAuxPalaceSlot = 'taiyuan' | 'taixi' | 'minggong' | 'shengong';

export interface BaziSystemInput {
  readonly gender: BaziGender;
  readonly targetYear?: number;
  readonly targetMonthBranchIndex?: number;
  readonly targetDayGanzhiIndex?: number;
  readonly targetHourGanzhiIndex?: number;
}

export interface BaziSystemOptions {
  readonly hemispherePolicy: HemisphereMonthPolicy;
  readonly silingSchool: SilingTableSchool;
  readonly dayunCount: number;
  readonly dayunStemWeight: number;
  readonly transitionWindowYears: number;
  readonly enableHourSensitivityScan: boolean;
}

export type XunkongResolutionState = 'VOID' | 'FILLED' | 'CLASHED_OPEN' | 'HARMONIZED';

export interface XunkongAuditEntry {
  readonly basis: 'year' | 'day';
  readonly voidBranches: readonly [number, number];
  readonly slotHits: readonly {
    readonly slot: BaziPillarSlot;
    readonly branchIndex: number;
    readonly resolutionState: XunkongResolutionState;
  }[];
}

export interface NatalPillarDetail {
  readonly slot: BaziPillarSlot;
  readonly indices: PillarIndices;
  readonly stemCode: HeavenlyStemCode;
  readonly branchCode: EarthlyBranchCode;
  readonly nayinCode: string;
  readonly nayinWuxing: Wuxing;
  readonly selfChangsheng: ChangshengStageCode;
  readonly dayMasterChangsheng: ChangshengStageCode;
  readonly palaceDomain: 'ancestors_parents' | 'parents_career' | 'self_spouse' | 'children_late';
  readonly periodRangeAges: readonly [number, number];
}

export interface AuxPalaceDetail {
  readonly palace: BaziAuxPalaceSlot;
  readonly indices: PillarIndices;
  readonly stemCode: HeavenlyStemCode;
  readonly branchCode: EarthlyBranchCode;
  readonly nayinCode: string;
  readonly dayMasterChangsheng: ChangshengStageCode;
}

export interface DayunStep {
  readonly index: number;
  readonly indices: PillarIndices;
  readonly stemCode: HeavenlyStemCode;
  readonly branchCode: EarthlyBranchCode;
  readonly nayinCode: string;
  readonly startAgeYears: number;
  readonly endAgeYears: number;
  readonly startUtcMs: number;
  readonly endUtcMs: number;
  readonly startIsoUtc: string;
}

export interface XiaoyunStep {
  readonly age: number;
  readonly indices: PillarIndices;
  readonly stemCode: HeavenlyStemCode;
  readonly branchCode: EarthlyBranchCode;
}

export interface HourSensitivityItem {
  readonly sliceIndex: number;
  readonly hourBranchIndex: number;
  readonly isLateZi: boolean;
  readonly dayPillar: PillarIndices;
  readonly hourPillar: PillarIndices;
  readonly strengthBand: DayMasterStrengthBand;
  readonly patternCode: BaziPatternCode;
  readonly primaryUsefulElement: Wuxing;
}

export interface B1NatalChartPayload {
  readonly gender: BaziGender;
  readonly threePillarMode: boolean;
  readonly hemispherePolicy: HemisphereMonthPolicy;
  readonly hemisphereInverted: boolean;
  readonly academicControversyClauseKey?: ClauseKey;
  readonly pillars: {
    readonly year: NatalPillarDetail;
    readonly month: NatalPillarDetail;
    readonly day: NatalPillarDetail;
    readonly hour: NatalPillarDetail | null;
  };
  readonly auxPalaces: {
    readonly taiyuan: AuxPalaceDetail;
    readonly taixi: AuxPalaceDetail | null;
    readonly minggong: AuxPalaceDetail | null;
    readonly shengong: AuxPalaceDetail | null;
  };
  readonly xunkong: {
    readonly year: XunkongAuditEntry;
    readonly day: XunkongAuditEntry;
  };
  readonly dayun: {
    readonly direction: 'forward' | 'backward';
    readonly jieDistanceSeconds: number;
    readonly startOffsetYears: number;
    readonly startOffsetMonths: number;
    readonly startOffsetDays: number;
    readonly startOffsetHours: number;
    readonly firstDayunStartUtcMs: number;
    readonly firstDayunStartIsoUtc: string;
    readonly steps: readonly DayunStep[];
  };
  readonly tongxian: {
    readonly activeBeforeAge: number;
    readonly rootPillarSlot: 'year' | 'month';
    readonly preDayunYearsCount: number;
  };
  readonly xiaoyun: readonly XiaoyunStep[];
  readonly hourSensitivityScan: readonly HourSensitivityItem[];
}

export interface SilingSegmentResolved {
  readonly stemIndex: number;
  readonly stemCode: HeavenlyStemCode;
  readonly shishen: ShishenCode;
  readonly nominalDays: number;
  readonly scaledDays: number;
  readonly startDayOffset: number;
  readonly endDayOffset: number;
  readonly isCommander: boolean;
}

export interface ClimateVector {
  readonly coldWarmScore: number;
  readonly dryWetScore: number;
  readonly temperatureBand: 'freezing' | 'cold' | 'balanced' | 'warm' | 'scorching';
  readonly moistureBand: 'parched' | 'dry' | 'balanced' | 'damp' | 'waterlogged';
  readonly needsFireWarming: boolean;
  readonly needsWaterCooling: boolean;
}

export interface B2ShishenSilingPayload {
  readonly dayMasterStemIndex: number;
  readonly dayMasterCode: HeavenlyStemCode;
  readonly dayMasterWuxing: Wuxing;
  readonly pillarShishen: Readonly<
    Record<
      BaziPillarSlot,
      {
        readonly stemShishen: ShishenCode | 'day_master';
        readonly hiddenStems: readonly {
          readonly stemIndex: number;
          readonly stemCode: HeavenlyStemCode;
          readonly role: CangganQiRole;
          readonly weight: number;
          readonly shishen: ShishenCode;
        }[];
      } | null
    >
  >;
  readonly shishenCounts: Readonly<Record<ShishenCode, number>>;
  readonly siling: {
    readonly school: SilingTableSchool;
    readonly exactSolarMonthDays: number;
    readonly elapsedDaysSinceJie: number;
    readonly commanderStemIndex: number;
    readonly commanderStemCode: HeavenlyStemCode;
    readonly commanderShishen: ShishenCode;
    readonly segments: readonly SilingSegmentResolved[];
  };
  readonly climate: ClimateVector;
}

export type VaultStatus =
  'CLOSED' | 'OPENED_BY_CLASH' | 'OPENED_BY_PUNISH' | 'DAMAGED' | 'ENTERING_TOMB';

export interface VaultStateEntry {
  readonly slot: BaziPillarSlot;
  readonly branchIndex: number;
  readonly branchCode: EarthlyBranchCode;
  readonly storedWuxing: Wuxing;
  readonly status: VaultStatus;
  readonly triggerSlot?: BaziPillarSlot;
}

export interface ZuogongPath {
  readonly pathId: string;
  readonly mode:
    | 'shishen_controls_qisha'
    | 'shangguan_generates_wealth'
    | 'official_generates_seal'
    | 'seal_transforms_killings'
    | 'lu_ren_captures_wealth'
    | 'clash_opens_vault'
    | 'combination_captures_guest';
  readonly actorSlot: BaziPillarSlot;
  readonly targetSlot: BaziPillarSlot;
  readonly actorCamp: 'HOST' | 'GUEST';
  readonly targetCamp: 'HOST' | 'GUEST';
  readonly efficiency: number;
  readonly clauseKey: ClauseKey;
}

export interface B3RelationEdgeDetail {
  readonly edgeId: string;
  readonly relationType: string;
  readonly participantSlots: readonly BaziPillarSlot[];
  readonly distance: PositionalDistance;
  readonly state: EdgeLifecycleState;
  readonly targetWuxing?: Wuxing;
  readonly transformationMet: boolean;
  readonly subKind?: string;
}

export interface B3RelationsZuogongPayload {
  readonly relations: readonly B3RelationEdgeDetail[];
  readonly effectiveStemWuxing: Readonly<Record<BaziPillarSlot, Wuxing | null>>;
  readonly branchHarmonyBoosts: Readonly<Record<Wuxing, number>>;
  readonly vaults: readonly VaultStateEntry[];
  readonly zuogongPaths: readonly ZuogongPath[];
}

export type DayMasterStrengthBand =
  'extreme_weak' | 'weak' | 'balanced' | 'strong' | 'extreme_strong';

export interface PillarStrengthLedgerRow {
  readonly slot: BaziPillarSlot;
  readonly stemContribution: number;
  readonly branchContribution: number;
  readonly seasonalCommandBonus: number;
  readonly party: 'self_party' | 'other_party' | 'mixed';
}

export interface B4StrengthPayload {
  readonly seasonalCommandScore: number;
  readonly rootSupportScore: number;
  readonly stemSupportScore: number;
  readonly selfPartyScore: number;
  readonly otherPartyScore: number;
  readonly totalCapacityScore: number;
  readonly supportRatio: number;
  readonly strengthBand: DayMasterStrengthBand;
  readonly effectiveWuxingScores: Readonly<Record<Wuxing, number>>;
  readonly missingElements: readonly Wuxing[];
  readonly pillarLedger: readonly PillarStrengthLedgerRow[];
}

export type BaziPatternCategory =
  'regular_eight' | 'jianlu_yuejie' | 'follow' | 'dominant' | 'transform' | 'dual_element';

export type BaziPatternCode =
  | 'zhengguan'
  | 'qisha'
  | 'zhengcai'
  | 'piancai'
  | 'zhengyin'
  | 'pianyin'
  | 'shishen'
  | 'shangguan'
  | 'jianlu'
  | 'yuejie'
  | 'cong_cai'
  | 'cong_sha'
  | 'cong_er'
  | 'cong_shi'
  | 'quzhi_wood'
  | 'yanshang_fire'
  | 'jiase_earth'
  | 'congge_metal'
  | 'runxia_water'
  | 'huaqi_earth'
  | 'huaqi_metal'
  | 'huaqi_water'
  | 'huaqi_wood'
  | 'huaqi_fire'
  | 'liang_shen_cheng_xiang';

export type PatternLifecycleStatus = 'FORMED' | 'RESCUED' | 'STRAINED' | 'BROKEN';

export type PatternPurityGrade =
  'pure_high' | 'medium_clear' | 'mixed_ordinary' | 'broken_unrescued';

export interface B5PatternPayload {
  readonly patternCode: BaziPatternCode;
  readonly category: BaziPatternCategory;
  readonly anchorShishen: ShishenCode;
  readonly status: PatternLifecycleStatus;
  readonly purityGrade: PatternPurityGrade;
  readonly ministerShishen: readonly ShishenCode[];
  readonly breakingFactors: readonly string[];
  readonly rescueFactors: readonly string[];
  readonly isFollowOrDominant: boolean;
  readonly clauseKeys: readonly ClauseKey[];
}

export type UsefulGodTier =
  'useful_primary' | 'favorable_joy' | 'neutral_idle' | 'unfavorable_ji' | 'enemy_chou';

export interface ArbiterConflictNote {
  readonly conflictCode:
    | 'TIAOHOU_VS_FUYI'
    | 'PATTERN_GUARD_VS_FUYI'
    | 'SPECIAL_TREND_OVERRIDES_BALANCE'
    | 'TONGGUAN_BRIDGES_COMBAT';
  readonly winningLayer:
    'special_trend' | 'pattern_guard' | 'extreme_tiaohou' | 'fuyi_balance' | 'tongguan';
  readonly favoredElement: Wuxing;
  readonly suppressedElement: Wuxing;
  readonly clauseKey: ClauseKey;
}

export interface B6UsefulGodPayload {
  readonly qiongtongGridKey: string;
  readonly qiongtongPrimaryStems: readonly HeavenlyStemCode[];
  readonly qiongtongSecondaryStems: readonly HeavenlyStemCode[];
  readonly qiongtongMatchedBranch:
    'primary_exposed' | 'secondary_exposed' | 'hidden_only' | 'lacking_tuning';
  readonly qiongtongMeritScore: number;
  readonly dimensionVectors: {
    readonly fuyi: Readonly<Record<Wuxing, number>>;
    readonly tiaohou: Readonly<Record<Wuxing, number>>;
    readonly patternGuard: Readonly<Record<Wuxing, number>>;
    readonly tongguan: Readonly<Record<Wuxing, number>>;
  };
  readonly finalElementWeights: Readonly<Record<Wuxing, number>>;
  readonly finalStemWeights: Readonly<Record<HeavenlyStemCode, number>>;
  readonly elementTiers: Readonly<Record<Wuxing, UsefulGodTier>>;
  readonly primaryUsefulElement: Wuxing;
  readonly secondaryJoyElements: readonly Wuxing[];
  readonly tabooElements: readonly Wuxing[];
  readonly dominantArbitrationLayer:
    'special_trend' | 'pattern_guard' | 'extreme_tiaohou' | 'fuyi_balance' | 'tongguan';
  readonly conflictNotes: readonly ArbiterConflictNote[];
  readonly clauseKeys: readonly ClauseKey[];
}

export interface ShenshaHit {
  readonly shenshaCode: string;
  readonly slot: BaziPillarSlot;
  readonly lookupBasis:
    | 'year_branch'
    | 'month_branch'
    | 'day_stem'
    | 'day_branch'
    | 'year_or_day_branch'
    | 'day_pillar'
    | 'nayin_stem'
    | 'xunkong';
  readonly baseNature: 'auspicious' | 'inauspicious' | 'mixed';
  readonly elementOverlay:
    'amplified_by_useful' | 'tempered_by_useful' | 'aggravated_by_taboo' | 'neutral';
  readonly placementTag?: 'wall_inside' | 'wall_outside';
  readonly confidence: 'heuristic';
  readonly ruleRef: RuleRef;
  readonly clauseKey: ClauseKey;
}

export interface B7ShenshaPayload {
  readonly hits: readonly ShenshaHit[];
  readonly bySlot: Readonly<Record<BaziPillarSlot, readonly string[]>>;
  readonly confidence: 'heuristic';
}

export interface StaticDiagnosticFinding {
  readonly code: string;
  readonly theme: ThemeDomain;
  readonly score: number;
  readonly confidence: ConfidenceLevel;
  readonly evidenceNodeIds: readonly string[];
  readonly clauseKeys: readonly ClauseKey[];
  readonly details: Readonly<Record<string, unknown>>;
}

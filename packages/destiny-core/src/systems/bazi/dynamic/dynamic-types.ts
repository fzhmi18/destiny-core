import type { PillarIndices } from '../../../kernel/index.js';
import type { EarthlyBranchCode, HeavenlyStemCode, Wuxing } from '../../../primitives/index.js';
import type { ClauseKey } from '../../../types/index.js';
import type { BaziPillarSlot } from '../types.js';

export type DynamicHierarchyLayer =
  'NATAL_BODY' | 'DAYUN_FRAMEWORK' | 'LIUNIAN_MONARCH' | 'LIUYUE_LIURI_LIUSHI_TRIGGER';

export type DynamicEventType =
  | 'SUIYUN_BINGLIN'
  | 'FUYIN'
  | 'FANYIN'
  | 'VAULT_OPENED'
  | 'VAULT_DAMAGED'
  | 'SANHE_COMPLETED'
  | 'PATTERN_BROKEN'
  | 'PATTERN_RESCUED'
  | 'USEFUL_GOD_BOUND';

export type SpecializedWindowDomain =
  | 'career_breakthrough'
  | 'wealth_windfall_or_loss'
  | 'marriage_union_or_crisis'
  | 'health_caution'
  | 'relocation_academic_shift';

export interface DynamicEventEdge {
  readonly eventId: string;
  readonly eventType: DynamicEventType;
  readonly layer: DynamicHierarchyLayer;
  readonly sourceTag: string;
  readonly targetSlot?: BaziPillarSlot | 'dayun';
  readonly polarity: 'bullish' | 'bearish' | 'volatile_neutral';
  readonly deltaScore: number;
  readonly targetWuxing?: Wuxing;
  readonly clauseKey: ClauseKey;
}

export interface SpecializedEventWindow {
  readonly domain: SpecializedWindowDomain;
  readonly direction: 'favorable_window' | 'risk_alert' | 'major_transition';
  readonly intensity: number;
  readonly peakMonthBranches: readonly number[];
  readonly triggerEventIds: readonly string[];
  readonly clauseKey: ClauseKey;
}

export interface MonthlyLuckPoint {
  readonly solarMonthOrder: number;
  readonly monthBranchIndex: number;
  readonly pillar: PillarIndices;
  readonly ganzhiCode: `${HeavenlyStemCode}_${EarthlyBranchCode}`;
  readonly score: number;
  readonly triggerDelta: number;
}

export interface FourDimensionLuckScores {
  readonly career: number;
  readonly wealth: number;
  readonly relationship: number;
  readonly vitality: number;
}

export interface AnnualDynamicEvaluation {
  readonly age: number;
  readonly gregorianYear: number;
  readonly liunian: PillarIndices;
  readonly liunianCode: `${HeavenlyStemCode}_${EarthlyBranchCode}`;
  readonly activeStage: 'tongxian_xiaoyun' | 'dayun' | 'dayun_handover';
  readonly activeLuckPillar: PillarIndices;
  readonly activeLuckCode: `${HeavenlyStemCode}_${EarthlyBranchCode}`;
  readonly handoverTransitionRatio: number;
  readonly anchoredToB6Primary: Wuxing;
  readonly natalBaseScore: number;
  readonly dayunDelta: number;
  readonly liunianDelta: number;
  readonly compositeScore: number;
  readonly volatility: number;
  readonly domainScores: FourDimensionLuckScores;
  readonly monthlyPoints: readonly MonthlyLuckPoint[];
  readonly fineTriggerDelta?: number;
  readonly events: readonly DynamicEventEdge[];
  readonly specializedWindows: readonly SpecializedEventWindow[];
}

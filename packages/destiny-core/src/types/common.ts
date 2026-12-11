/** Three-tier honesty confidence calibration required on every computation node and edge */
export type ConfidenceLevel = 'exact' | 'derived' | 'heuristic';

/** Numeric ordering of ConfidenceLevel for lattice min/propagation */
export const CONFIDENCE_RANK: Readonly<Record<ConfidenceLevel, number>> = {
  heuristic: 1,
  derived: 2,
  exact: 3,
};

/** Propagates minimum confidence across upstream inputs */
export function minConfidence(...levels: readonly ConfidenceLevel[]): ConfidenceLevel {
  let lowest: ConfidenceLevel = 'exact';
  for (const lvl of levels) {
    if (CONFIDENCE_RANK[lvl] < CONFIDENCE_RANK[lowest]) {
      lowest = lvl;
    }
  }
  return lowest;
}

/** Four objective metaphysics paradigm categories */
export type ParadigmCategory =
  'A_TIMELINE' | 'B_DIVINATION' | 'C_SPATIOTEMPORAL' | 'D_MACRO_STRATEGIC';

export type BuiltinSystemId =
  'bazi' | 'ziwei' | 'astrology' | 'liuyao' | 'qimen' | 'meihua' | 'cards' | 'almanac' | 'fengshui';

export type OfficialPluginSystemId = 'liuren' | 'qizheng' | 'taiyi';

export type SystemId = BuiltinSystemId | OfficialPluginSystemId | `custom:${string}`;

/** Mandatory inquiry domain for Paradigm B divination systems */
export type QuestionDomain =
  | 'career_official'
  | 'wealth_investment'
  | 'marriage_romance'
  | 'health_safety'
  | 'litigation_compete'
  | 'travel_relocation'
  | 'lost_property'
  | 'academic_exam'
  | 'general_inquiry'
  | 'cooperation_partnership';
export const ALL_QUESTION_DOMAINS: readonly QuestionDomain[] = [
  'career_official',
  'wealth_investment',
  'marriage_romance',
  'health_safety',
  'litigation_compete',
  'travel_relocation',
  'lost_property',
  'academic_exam',
  'general_inquiry',
  'cooperation_partnership',
];

/** Unified 8-domain ontology for L3 cross-system synthesis */
export type ThemeDomain =
  | 'vitality_self'
  | 'career_authority'
  | 'wealth_resource'
  | 'relationship_union'
  | 'intellect_creativity'
  | 'social_alliance'
  | 'mobility_change'
  | 'risk_challenge';

export const ALL_THEME_DOMAINS: readonly ThemeDomain[] = [
  'vitality_self',
  'career_authority',
  'wealth_resource',
  'relationship_union',
  'intellect_creativity',
  'social_alliance',
  'mobility_change',
  'risk_challenge',
] as const;

/** Structured reference to a deterministic rule registry entry and public-domain canon citation */
export interface RuleRef {
  readonly ruleId: string;
  readonly canonSourceId: string;
  readonly sectionCode: string;
  readonly schoolTag: string;
}

/** Lazy-loading lookup key for @destiny-core/canon-zh and @destiny-core/canon-en */
export type ClauseKey = `${string}:${string}`;

/** Four-state lifecycle of a relation edge */
export type EdgeLifecycleState = 'ACTIVE' | 'TRANSFORMED' | 'BLOCKED' | 'CONDITIONAL';

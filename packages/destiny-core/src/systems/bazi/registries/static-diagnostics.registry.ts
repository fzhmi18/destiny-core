import type { ShishenCode, Wuxing } from '../../../primitives/index.js';
import type { ClauseKey, RuleRef } from '../../../types/index.js';

export interface TenGodComboArchetype {
  readonly code: string;
  readonly requiredAll: readonly ShishenCode[];
  readonly traitCode: string;
  readonly clauseKey: ClauseKey;
}

export const PERSONALITY_COMBO_REGISTRY: readonly TenGodComboArchetype[] = [
  {
    code: 'sha_yin_xiang_sheng',
    requiredAll: ['qisha', 'zhengyin'],
    traitCode: 'decisive_strategic_authority',
    clauseKey: 'bazi:static.personality.sha_yin_xiang_sheng',
  },
  {
    code: 'shang_guan_pei_yin',
    requiredAll: ['shangguan', 'zhengyin'],
    traitCode: 'creative_restrained_scholar',
    clauseKey: 'bazi:static.personality.shang_guan_pei_yin',
  },
  {
    code: 'shi_shang_sheng_cai',
    requiredAll: ['shishen', 'piancai'],
    traitCode: 'resourceful_commercial_acumen',
    clauseKey: 'bazi:static.personality.shi_shang_sheng_cai',
  },
  {
    code: 'guan_sha_hun_za',
    requiredAll: ['zhengguan', 'qisha'],
    traitCode: 'multi_pressure_ambivalence',
    clauseKey: 'bazi:static.personality.guan_sha_hun_za',
  },
  {
    code: 'xiao_shen_duo_shi',
    requiredAll: ['pianyin', 'shishen'],
    traitCode: 'introspective_guarded_shift',
    clauseKey: 'bazi:static.personality.xiao_shen_duo_shi',
  },
];

export const SHISHEN_TEMPERAMENT_TAGS: Readonly<
  Record<ShishenCode, { readonly outerTag: string; readonly innerTag: string }>
> = {
  bijian: { outerTag: 'autonomous_steady', innerTag: 'self_reliant_firm' },
  jiecai: { outerTag: 'charismatic_competitive', innerTag: 'bold_risk_tolerant' },
  shishen: { outerTag: 'gentle_appreciative', innerTag: 'optimistic_refined' },
  shangguan: { outerTag: 'expressive_sharp', innerTag: 'unconventional_proud' },
  piancai: { outerTag: 'generous_opportunistic', innerTag: 'agile_expansive' },
  zhengcai: { outerTag: 'pragmatic_diligent', innerTag: 'prudent_steward' },
  qisha: { outerTag: 'commanding_vigilant', innerTag: 'resilient_intense' },
  zhengguan: { outerTag: 'principled_orderly', innerTag: 'responsible_orthodox' },
  pianyin: { outerTag: 'perceptive_unorthodox', innerTag: 'detached_intuitive' },
  zhengyin: { outerTag: 'benevolent_scholarly', innerTag: 'nurturing_reflective' },
};

export const INDUSTRY_BY_WUXING: Readonly<Record<Wuxing, readonly string[]>> = {
  wood: ['education_publishing', 'forestry_botany', 'textiles_design', 'healthcare_herbal'],
  fire: ['energy_optics', 'ai_semiconductor_compute', 'media_arts', 'hospitality_culinary'],
  earth: [
    'real_estate_infrastructure',
    'agriculture_land',
    'trust_consulting',
    'materials_ceramics',
  ],
  metal: ['finance_quant', 'precision_machinery', 'legal_compliance', 'metallurgy_hardware'],
  water: ['logistics_trade', 'shipping_aviation', 'data_cloud_flow', 'research_advisory'],
};

export interface TcmOrganCorrelation {
  readonly zangOrgan: string;
  readonly fuOrgan: string;
  readonly tissueSystem: string;
  readonly excessClauseKey: ClauseKey;
  readonly deficiencyClauseKey: ClauseKey;
}

export const TCM_WUXING_ORGANS: Readonly<Record<Wuxing, TcmOrganCorrelation>> = {
  wood: {
    zangOrgan: 'liver',
    fuOrgan: 'gallbladder',
    tissueSystem: 'tendons_eyes_autonomic',
    excessClauseKey: 'bazi:static.health.wood_excess',
    deficiencyClauseKey: 'bazi:static.health.wood_deficiency',
  },
  fire: {
    zangOrgan: 'heart',
    fuOrgan: 'small_intestine',
    tissueSystem: 'vascular_spirit_tongue',
    excessClauseKey: 'bazi:static.health.fire_excess',
    deficiencyClauseKey: 'bazi:static.health.fire_deficiency',
  },
  earth: {
    zangOrgan: 'spleen',
    fuOrgan: 'stomach',
    tissueSystem: 'digestive_muscles_metabolism',
    excessClauseKey: 'bazi:static.health.earth_excess',
    deficiencyClauseKey: 'bazi:static.health.earth_deficiency',
  },
  metal: {
    zangOrgan: 'lung',
    fuOrgan: 'large_intestine',
    tissueSystem: 'respiratory_skin_immune',
    excessClauseKey: 'bazi:static.health.metal_excess',
    deficiencyClauseKey: 'bazi:static.health.metal_deficiency',
  },
  water: {
    zangOrgan: 'kidney',
    fuOrgan: 'bladder',
    tissueSystem: 'endocrine_skeletal_hearing',
    excessClauseKey: 'bazi:static.health.water_excess',
    deficiencyClauseKey: 'bazi:static.health.water_deficiency',
  },
};

export const STATIC_DIAGNOSTIC_RULE_REF: RuleRef = {
  ruleId: 'bazi.static_diagnostics.v1',
  canonSourceId: 'sanming_tonghui',
  sectionCode: 'juan_06_liuqin_jibing',
  schoolTag: 'classical_synthesis',
};

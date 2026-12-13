import { BONE_WEIGHT_ZH } from './registries/bone-weight.registry.js';
export { loadExtendedCanonZhEntry } from './extended-loader.js';
import { KONGMING_ZH } from './registries/kongming.registry.js';
import { ZHUGE_ZH } from './registries/zhuge.registry.js';
import { TEMPLE_LOTS_ZH } from './registries/temple-lots.registry.js';
import { SPRINT_B_ZH } from './registries/sprint-b.registry.js';
import { EXTENDED_DIVINATION_ZH } from './registries/extended-divination.registry.js';
import { FENGSHUI_PAIRS_ZH } from './registries/fengshui-pairs.registry.js';
import { QIMEN_STEMS_ZH } from './registries/qimen-stems.registry.js';
import type { ClauseKey } from 'destiny-core/types';
import { TAIYI_ZH } from './registries/taiyi.registry.js';
import { QIZHENG_ZH } from './registries/qizheng.registry.js';
import { LIUREN_BIFA_ZH } from './registries/liuren-bifa.registry.js';
import { LIUREN_SYMBOLS_ZH } from './registries/liuren-symbols.registry.js';
import { PHASE3_ZH } from './registries/phase3.registry.js';
import {
  PHASE2_ZH,
  ZIWEI_CLASSICAL_ZH,
  ASTROLOGY_LABELS_ZH,
  ASTROLOGY_GEOMETRY_LABELS_ZH,
} from './registries/phase2.registry.js';
import { QIONGTONG_EARTH_METAL_WATER_ZH } from './registries/qiongtong-emw.registry.js';
import { QIONGTONG_WOOD_FIRE_ZH } from './registries/qiongtong-wf.registry.js';
import { SANMING_JIAZI_60_ZH } from './registries/sanming-jiazi60.registry.js';
import { SANMING_SHENSHA_AND_SYSTEM_ZH } from './registries/sanming-shensha-stems.registry.js';
import { ZIPING_PATTERNS_ZH } from './registries/ziping-patterns.registry.js';
import {
  attachProvenance,
  validateCanonProvenance,
  type CanonLicenseBasis,
  type CanonProvenance,
} from './provenance.js';

export { validateCanonProvenance, type CanonLicenseBasis, type CanonProvenance };

export interface CanonEntryZh extends CanonProvenance {
  readonly editionTextStatus?:
    'external_edition_adapter_required' | 'collated_transcription' | 'witness_omission';
  readonly observabilityLimitations?: readonly string[];
  readonly readingFramework?: Readonly<Record<string, string>>;
  readonly sourceEvidence?: {
    readonly url: string;
    readonly edition: string;
    readonly locator: string;
    readonly collationNote: string;
  };
  readonly interpretationStatus?: 'structural_only' | 'source_verified' | 'pending_collation';
  readonly clauseKey: ClauseKey;
  readonly canonTitle: string;
  readonly classicalExcerpt?: string;
  readonly modernSummaryZh: string;
}

export type RawCanonEntryZh = Omit<CanonEntryZh, keyof CanonProvenance> & Partial<CanonProvenance>;

export interface CanonZhLoader {
  lookup(clauseKey: ClauseKey): CanonEntryZh | undefined;
  keys(): readonly ClauseKey[];
}

const BUILTIN_BOUNDARY_CLAUSES_ZH: Readonly<Record<string, CanonEntryZh>> = {
  'kernel:boundary.shichen_crossing': {
    clauseKey: 'kernel:boundary.shichen_crossing',
    canonTitle: '时辰交界敏感窗口',
    sourceBook: 'destiny-core 时间与紫微证据规范',
    eraOrAuthor: 'destiny-core 项目原创编纂',
    editionNote: '原创技术综合说明，非古籍原文引用',
    licenseBasis: 'original_synthesis',
    modernSummaryZh: '有效太阳时接近时辰交界，须按时间精度与既定时制比较相邻时柱。',
  },
  'kernel:boundary.dst_transition': {
    clauseKey: 'kernel:boundary.dst_transition',
    canonTitle: '夏令时转换敏感窗口',
    sourceBook: 'destiny-core 时间与紫微证据规范',
    eraOrAuthor: 'destiny-core 项目原创编纂',
    editionNote: '原创技术综合说明，非古籍原文引用',
    licenseBasis: 'original_synthesis',
    modernSummaryZh: '民用时间接近夏令时转换或处于跳时、重叠窗口，须保留所选时区偏移与消歧证据。',
  },
  'ziwei:ziwei_transformation_signals': {
    clauseKey: 'ziwei:ziwei_transformation_signals',
    canonTitle: '紫微四化信号',
    sourceBook: 'destiny-core 时间与紫微证据规范',
    eraOrAuthor: 'destiny-core 项目原创编纂',
    editionNote: '原创技术综合说明，非古籍原文引用',
    licenseBasis: 'original_synthesis',
    modernSummaryZh: '依据所选流派四化表汇总生年与飞化信号，仅表示盘面结构，不证明现实事件。',
  },
  'kernel:boundary.solar_term_crossing': {
    clauseKey: 'kernel:boundary.solar_term_crossing',
    canonTitle: '钦定协纪辨方书·历法总论',
    sourceBook: '钦定协纪辨方书',
    eraOrAuthor: '清·乾隆敕撰（允禄等纂修）',
    editionNote: '四库全书公版通行本历法总论提要',
    licenseBasis: 'public_domain',
    modernSummaryZh: '出生或起课时刻处于交节临界敏感窗口，建议结合前后双节气盘核验实事定盘。',
  },
  'kernel:boundary.zi_hour_crossing': {
    clauseKey: 'kernel:boundary.zi_hour_crossing',
    canonTitle: '三命通会·论日时',
    sourceBook: '三命通会',
    eraOrAuthor: '明·万民英',
    editionNote: '四库全书公版通行本卷一论日时提要',
    licenseBasis: 'public_domain',
    modernSummaryZh: '出生时刻处于早晚子时或夜半换日交界，不同流派在日柱与时柱归属上存在分歧。',
  },
  'kernel:alignment.spring_lichun_stagger': {
    clauseKey: 'kernel:alignment.spring_lichun_stagger',
    canonTitle: '钦定协纪辨方书·岁首立春辨',
    sourceBook: '钦定协纪辨方书',
    eraOrAuthor: '清·乾隆敕撰（允禄等纂修）',
    editionNote: '四库全书公版通行本岁首辨析提要',
    licenseBasis: 'public_domain',
    modernSummaryZh: '立春交节与农历正月初一存在交错窗口，八字以立春换年，紫微民俗多以春节换年。',
  },
  'ethics:medical_diagnosis_prohibited': {
    clauseKey: 'ethics:medical_diagnosis_prohibited',
    canonTitle: '现代专业伦理与可观测性边界声明',
    sourceBook: 'destiny-core 专业伦理与可观测性规范',
    eraOrAuthor: 'destiny-core 项目原创编纂',
    editionNote: '独立原创编写的现代伦理与医疗边界声明',
    licenseBasis: 'original_synthesis',
    modernSummaryZh: '术数推演仅供传统文化学术与生活参考，严禁替代现代循证医学诊断与临床治疗。',
  },
};

export const BUILTIN_CANON_ZH_TABLE: Readonly<Record<string, CanonEntryZh>> = {
  ...BONE_WEIGHT_ZH,
  ...KONGMING_ZH,
  ...ZHUGE_ZH,
  ...TEMPLE_LOTS_ZH,
  ...attachProvenance(EXTENDED_DIVINATION_ZH, {
    sourceBook: 'destiny-core v1.3 原创结构规范',
    eraOrAuthor: 'destiny-core 项目作者',
    editionNote: '独立结构综合说明，第一版。',
    licenseBasis: 'original_synthesis',
  }),
  'mansion27:birth': {
    clauseKey: 'mansion27:birth',
    sourceBook: 'Sukuyokyo',
    eraOrAuthor: 'Tang Dynasty, Amoghavajra',
    editionNote: 'Original structural summary of public-domain rules; no modern commentary copied',
    licenseBasis: 'original_synthesis',
    canonTitle: '宿曜经',
    modernSummaryZh: '依月十五望宿顺逆计日；闰月复用同名月为项目明示约定。',
  },
  'mansion27:relation': {
    clauseKey: 'mansion27:relation',
    sourceBook: 'Sukuyokyo',
    eraOrAuthor: 'Tang Dynasty, Amoghavajra',
    editionNote: 'Original structural summary of public-domain rules; no modern commentary copied',
    licenseBasis: 'original_synthesis',
    canonTitle: '宿曜经',
    modernSummaryZh: '依三九法推双向角色，每九宿复现，保留双方角色与环形距离。',
  },
  'fengshui:bazhai_personal': {
    clauseKey: 'fengshui:bazhai_personal',
    sourceBook: 'Bazhai Mingjing',
    eraOrAuthor: 'Qing Dynasty',
    editionNote: 'Original structural summary of public-domain rules; no modern commentary copied',
    licenseBasis: 'original_synthesis',
    canonTitle: '八宅明镜',
    modernSummaryZh: '依据命卦推八方游年；输入年以立春划分，与风水主引擎一致。',
  },
  ...attachProvenance(TAIYI_ZH, {
    sourceBook: '太乙金镜式经 / 太乙统宗宝鉴',
    eraOrAuthor: '唐·王希明 / 元·晓山老人',
    editionNote: '四库全书公版太乙数局与神煞条文提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(QIZHENG_ZH, {
    sourceBook: '果老星宗 / 郑氏星案',
    eraOrAuthor: '明·陆位辑 / 明·郑希诚',
    editionNote: '四库全书公版七政四余条文提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(LIUREN_BIFA_ZH, {
    sourceBook: '大六壬毕法赋',
    eraOrAuthor: '宋·凌福之',
    editionNote: '公版古籍毕法百章提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(LIUREN_SYMBOLS_ZH, {
    sourceBook: '大六壬指南 / 壬归',
    eraOrAuthor: '明·陈公献 / 清·程树勋',
    editionNote: '公版古籍六壬课传与十二神将提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(PHASE3_ZH, {
    sourceBook: '增删卜易 / 奇门遁甲统宗 / 沈氏玄空学 / 协纪辨方书',
    eraOrAuthor: '清·野鹤老人 / 沈竹礽 / 钦定编纂',
    editionNote: '公版古籍六爻、奇门、玄空与择吉通行本提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(SPRINT_B_ZH, {
    sourceBook: '多体系理法边界与现代结构化说明汇编',
    eraOrAuthor: 'destiny-core 项目原创编纂',
    editionNote: '基于公版古典术数框架编写的原创现代提要与边界声明',
    licenseBasis: 'original_synthesis',
  }),
  ...attachProvenance(FENGSHUI_PAIRS_ZH, {
    sourceBook: '紫白诀 / 飞星赋 / 沈氏玄空学',
    eraOrAuthor: '清·沈竹礽等',
    editionNote: '公版古籍八十一双星组合动态运势提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(QIMEN_STEMS_ZH, {
    sourceBook: '奇门旨归·卷五（十干克应）',
    eraOrAuthor: '清·朱浩文辑',
    editionNote: '公版古籍十干克应表逐条提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(PHASE2_ZH, {
    sourceBook: '子平、紫微与古典占星跨体系综述',
    eraOrAuthor: 'destiny-core 项目原创编纂',
    editionNote: '基于公版典籍术语整理的跨体系合参结构化说明',
    licenseBasis: 'original_synthesis',
  }),
  ...attachProvenance(ZIWEI_CLASSICAL_ZH, {
    sourceBook: '紫微斗数全书',
    eraOrAuthor: '明·罗洪先辑（托名陈希夷）',
    editionNote: '维基文库公版通行本卷二格局与星曜提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(ASTROLOGY_LABELS_ZH, {
    sourceBook: 'Christian Astrology & Tetrabiblos',
    eraOrAuthor: 'Claudius Ptolemy (2nd c.) / William Lilly (1647)',
    editionNote: '公版古典占星术语现代中文译注与结构标签',
    licenseBasis: 'original_synthesis',
  }),
  ...attachProvenance(ASTROLOGY_GEOMETRY_LABELS_ZH, {
    sourceBook: 'Tetrabiblos & Christian Astrology',
    eraOrAuthor: 'Claudius Ptolemy (2nd c.) / William Lilly (1647)',
    editionNote: '公版古典占星相位与几何构型中文译注',
    licenseBasis: 'original_synthesis',
  }),
  ...BUILTIN_BOUNDARY_CLAUSES_ZH,
  ...attachProvenance(QIONGTONG_WOOD_FIRE_ZH, {
    sourceBook: '穷通宝鉴（栏江网）',
    eraOrAuthor: '清·余春台编订',
    editionNote: '公版古籍木火日主四十八格摘录与现代提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(QIONGTONG_EARTH_METAL_WATER_ZH, {
    sourceBook: '穷通宝鉴（栏江网）',
    eraOrAuthor: '清·余春台编订',
    editionNote: '公版古籍土金水日主七十二格摘录与现代提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(ZIPING_PATTERNS_ZH, {
    sourceBook: '子平真诠',
    eraOrAuthor: '清·沈孝瞻',
    editionNote: '公版古籍通行本格局成败与救应提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(SANMING_SHENSHA_AND_SYSTEM_ZH, {
    sourceBook: '三命通会',
    eraOrAuthor: '明·万民英',
    editionNote: '四库全书公版通行本神煞与体系总论提要',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(SANMING_JIAZI_60_ZH, {
    sourceBook: '三命通会·论六十甲子日柱',
    eraOrAuthor: '明·万民英',
    editionNote: '四库全书公版通行本六十甲子提要',
    licenseBasis: 'public_domain',
  }),
};

function synthesizeParametricFallbackZh(clauseKey: ClauseKey): CanonEntryZh | undefined {
  if (
    clauseKey.startsWith('bazi:static.personality.outer_') ||
    clauseKey.startsWith('bazi:static.personality.inner_')
  ) {
    return {
      clauseKey,
      canonTitle: '子平真诠·论十神心性表里',
      sourceBook: '子平真诠',
      eraOrAuthor: '清·沈孝瞻',
      editionNote: '公版古籍十神心性规则的结构化参数提要',
      licenseBasis: 'original_synthesis',
      modernSummaryZh: '天干透出十神表征外显处世风格，日支坐下与月令司令藏干表征内在核心心性。',
    };
  }
  if (clauseKey.startsWith('bazi:static.career.')) {
    return {
      clauseKey,
      canonTitle: '三命通会·论财官事业',
      sourceBook: '三命通会',
      eraOrAuthor: '明·万民英',
      editionNote: '公版古籍财官理法的结构化参数提要',
      licenseBasis: 'original_synthesis',
      modernSummaryZh: '锚定 B6 真喜用五行匹配优势行业，结合正偏财结构与财库开闭核定求财模式。',
    };
  }
  if (clauseKey.startsWith('bazi:naming.')) {
    return {
      clauseKey,
      canonTitle: '穷通宝鉴·用神起名参要',
      sourceBook: '穷通宝鉴（栏江网）',
      eraOrAuthor: '清·余春台编订',
      editionNote: '基于公版用神原则的原创起名参数提要',
      licenseBasis: 'original_synthesis',
      modernSummaryZh: '起名选字严格锚定 B6 仲裁真喜用五行与调候急需，摒弃机械补缺误区。',
    };
  }
  if (clauseKey.startsWith('bazi:relation.') || clauseKey.startsWith('primitives:')) {
    return {
      clauseKey,
      canonTitle: '渊海子平·论干支生克刑冲合会',
      sourceBook: '渊海子平',
      eraOrAuthor: '宋·徐升辑',
      editionNote: '公版古籍干支关系规则的结构化参数提要',
      licenseBasis: 'original_synthesis',
      modernSummaryZh: '干支关系按位置距离与月令引化条件判定活跃、合化、受阻或待缘四态。',
    };
  }
  if (clauseKey.startsWith('bazi:rectify.')) {
    return {
      clauseKey,
      canonTitle: '三命通会·论十二时辰校定',
      sourceBook: '三命通会',
      eraOrAuthor: '明·万民英',
      editionNote: '公版古籍时辰校定原则的结构化参数提要',
      licenseBasis: 'original_synthesis',
      modernSummaryZh: '针对候选时辰的关键格局与六亲限运特征，回溯过往实事交叉核验定盘。',
    };
  }
  return undefined;
}

export function createCanonZhLoader(
  extraEntries?: Readonly<Record<string, CanonEntryZh>>,
): CanonZhLoader {
  if (extraEntries) {
    for (const entry of Object.values(extraEntries)) {
      validateCanonProvenance(entry);
    }
  }
  const table: Record<string, CanonEntryZh> = {
    ...BUILTIN_CANON_ZH_TABLE,
    ...extraEntries,
  };
  return {
    lookup(clauseKey: ClauseKey): CanonEntryZh | undefined {
      return table[clauseKey] ?? synthesizeParametricFallbackZh(clauseKey);
    },
    keys(): readonly ClauseKey[] {
      return Object.keys(table) as ClauseKey[];
    },
  };
}

import { SPRINT_B_ZH } from './registries/sprint-b.registry.js';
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

export interface CanonEntryZh {
  readonly interpretationStatus?: 'structural_only' | 'source_verified' | 'pending_collation';
  readonly clauseKey: ClauseKey;
  readonly canonTitle: string;
  readonly publicDomainVerified: true;
  readonly classicalExcerpt?: string;
  readonly modernSummaryZh: string;
}

export interface CanonZhLoader {
  lookup(clauseKey: ClauseKey): CanonEntryZh | undefined;
  keys(): readonly ClauseKey[];
}

const BUILTIN_BOUNDARY_CLAUSES_ZH: Readonly<Record<string, CanonEntryZh>> = {
  'kernel:boundary.solar_term_crossing': {
    clauseKey: 'kernel:boundary.solar_term_crossing',
    canonTitle: '钦定协纪辨方书·历法总论',
    publicDomainVerified: true,
    modernSummaryZh: '出生或起课时刻处于交节临界敏感窗口，建议结合前后双节气盘核验实事定盘。',
  },
  'kernel:boundary.zi_hour_crossing': {
    clauseKey: 'kernel:boundary.zi_hour_crossing',
    canonTitle: '三命通会·论日时',
    publicDomainVerified: true,
    modernSummaryZh: '出生时刻处于早晚子时或夜半换日交界，不同流派在日柱与时柱归属上存在分歧。',
  },
  'kernel:alignment.spring_lichun_stagger': {
    clauseKey: 'kernel:alignment.spring_lichun_stagger',
    canonTitle: '钦定协纪辨方书·岁首立春辨',
    publicDomainVerified: true,
    modernSummaryZh: '立春交节与农历正月初一存在交错窗口，八字以立春换年，紫微民俗多以春节换年。',
  },
  'ethics:medical_diagnosis_prohibited': {
    clauseKey: 'ethics:medical_diagnosis_prohibited',
    canonTitle: '现代专业伦理与可观测性边界声明',
    publicDomainVerified: true,
    modernSummaryZh: '术数推演仅供传统文化学术与生活参考，严禁替代现代循证医学诊断与临床治疗。',
  },
};

export const BUILTIN_CANON_ZH_TABLE: Readonly<Record<string, CanonEntryZh>> = {
  ...TAIYI_ZH,
  ...QIZHENG_ZH,
  ...LIUREN_BIFA_ZH,
  ...LIUREN_SYMBOLS_ZH,
  ...PHASE3_ZH,
  ...SPRINT_B_ZH,
  ...FENGSHUI_PAIRS_ZH,
  ...QIMEN_STEMS_ZH,
  ...PHASE2_ZH,
  ...ZIWEI_CLASSICAL_ZH,
  ...ASTROLOGY_LABELS_ZH,
  ...ASTROLOGY_GEOMETRY_LABELS_ZH,
  ...BUILTIN_BOUNDARY_CLAUSES_ZH,
  ...QIONGTONG_WOOD_FIRE_ZH,
  ...QIONGTONG_EARTH_METAL_WATER_ZH,
  ...ZIPING_PATTERNS_ZH,
  ...SANMING_SHENSHA_AND_SYSTEM_ZH,
  ...SANMING_JIAZI_60_ZH,
};

function synthesizeParametricFallbackZh(clauseKey: ClauseKey): CanonEntryZh | undefined {
  if (
    clauseKey.startsWith('bazi:static.personality.outer_') ||
    clauseKey.startsWith('bazi:static.personality.inner_')
  ) {
    return {
      clauseKey,
      canonTitle: '子平真诠·论十神心性表里',
      publicDomainVerified: true,
      modernSummaryZh: '天干透出十神表征外显处世风格，日支坐下与月令司令藏干表征内在核心心性。',
    };
  }
  if (clauseKey.startsWith('bazi:static.career.')) {
    return {
      clauseKey,
      canonTitle: '三命通会·论财官事业',
      publicDomainVerified: true,
      modernSummaryZh: '锚定 B6 真喜用五行匹配优势行业，结合正偏财结构与财库开闭核定求财模式。',
    };
  }
  if (clauseKey.startsWith('bazi:naming.')) {
    return {
      clauseKey,
      canonTitle: '穷通宝鉴·用神起名参要',
      publicDomainVerified: true,
      modernSummaryZh: '起名选字严格锚定 B6 仲裁真喜用五行与调候急需，摒弃机械补缺误区。',
    };
  }
  if (clauseKey.startsWith('bazi:relation.') || clauseKey.startsWith('primitives:')) {
    return {
      clauseKey,
      canonTitle: '渊海子平·论干支生克刑冲合会',
      publicDomainVerified: true,
      modernSummaryZh: '干支关系按位置距离与月令引化条件判定活跃、合化、受阻或待缘四态。',
    };
  }
  if (clauseKey.startsWith('bazi:rectify.')) {
    return {
      clauseKey,
      canonTitle: '三命通会·论十二时辰校定',
      publicDomainVerified: true,
      modernSummaryZh: '针对候选时辰的关键格局与六亲限运特征，回溯过往实事交叉核验定盘。',
    };
  }
  return undefined;
}

export function createCanonZhLoader(
  extraEntries?: Readonly<Record<string, CanonEntryZh>>,
): CanonZhLoader {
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

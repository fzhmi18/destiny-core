import { BONE_WEIGHT_EN } from './registries/bone-weight.registry.js';
export { loadExtendedCanonEnEntry } from './extended-loader.js';
import { KONGMING_EN } from './registries/kongming.registry.js';
import { ZHUGE_EN } from './registries/zhuge.registry.js';
import { TEMPLE_LOTS_EN } from './registries/temple-lots.registry.js';
import { SPRINT_B_EN } from './registries/sprint-b.registry.js';
import { EXTENDED_DIVINATION_EN } from './registries/extended-divination.registry.js';
import { FENGSHUI_PAIRS_EN } from './registries/fengshui-pairs.registry.js';
import { QIMEN_STEMS_EN } from './registries/qimen-stems.registry.js';
import type { ClauseKey } from 'destiny-core/types';
import { TAIYI_EN } from './registries/taiyi.registry.js';
import { QIZHENG_EN } from './registries/qizheng.registry.js';
import { LIUREN_BIFA_EN } from './registries/liuren-bifa.registry.js';
import { LIUREN_SYMBOLS_EN } from './registries/liuren-symbols.registry.js';
import { PHASE3_EN } from './registries/phase3-en.registry.js';
import {
  PHASE2_EN,
  ASTROLOGY_LABELS_EN,
  ZIWEI_CLASSICAL_EN,
  ASTROLOGY_GEOMETRY_LABELS_EN,
} from './registries/phase2-en.registry.js';
import { QIONGTONG_EARTH_METAL_WATER_EN } from './registries/qiongtong-emw-en.registry.js';
import { QIONGTONG_WOOD_FIRE_EN } from './registries/qiongtong-wf-en.registry.js';
import { SANMING_JIAZI_60_EN } from './registries/sanming-jiazi60-en.registry.js';
import { SANMING_SHENSHA_AND_SYSTEM_EN } from './registries/sanming-shensha-stems-en.registry.js';
import { ZIPING_PATTERNS_EN } from './registries/ziping-patterns-en.registry.js';
import {
  attachProvenance,
  validateCanonProvenance,
  type CanonLicenseBasis,
  type CanonProvenance,
} from './provenance.js';

export { validateCanonProvenance, type CanonLicenseBasis, type CanonProvenance };

export interface CanonEntryEn extends CanonProvenance {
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
  readonly sourceWorkEn: string;
  readonly termEn: string;
  readonly summaryEn: string;
}

export type RawCanonEntryEn = Omit<CanonEntryEn, keyof CanonProvenance> & Partial<CanonProvenance>;

export interface CanonEnLoader {
  lookup(clauseKey: ClauseKey): CanonEntryEn | undefined;
  keys(): readonly ClauseKey[];
}

const BUILTIN_BOUNDARY_CLAUSES_EN: Readonly<Record<string, CanonEntryEn>> = {
  'kernel:boundary.shichen_crossing': {
    clauseKey: 'kernel:boundary.shichen_crossing',
    sourceWorkEn: 'destiny-core Time and Ziwei Evidence Specification',
    sourceBook: 'destiny-core Time and Ziwei Evidence Specification',
    eraOrAuthor: 'destiny-core Project Authors',
    editionNote: 'Original technical synthesis; no claim of a classical quotation',
    licenseBasis: 'original_synthesis',
    termEn: 'Double-hour transition',
    summaryEn:
      'The effective solar time lies near a double-hour boundary. Compare the adjacent hour pillars with the configured time precision.',
  },
  'kernel:boundary.dst_transition': {
    clauseKey: 'kernel:boundary.dst_transition',
    sourceWorkEn: 'destiny-core Time and Ziwei Evidence Specification',
    sourceBook: 'destiny-core Time and Ziwei Evidence Specification',
    eraOrAuthor: 'destiny-core Project Authors',
    editionNote: 'Original technical synthesis; no claim of a classical quotation',
    licenseBasis: 'original_synthesis',
    termEn: 'Civil daylight-saving transition',
    summaryEn:
      'The civil timestamp is near a daylight-saving transition or falls in a gap or fold. Retain the selected offset and disambiguation as evidence.',
  },
  'ziwei:ziwei_transformation_signals': {
    clauseKey: 'ziwei:ziwei_transformation_signals',
    sourceWorkEn: 'destiny-core Time and Ziwei Evidence Specification',
    sourceBook: 'destiny-core Time and Ziwei Evidence Specification',
    eraOrAuthor: 'destiny-core Project Authors',
    editionNote: 'Original technical synthesis; no claim of a classical quotation',
    licenseBasis: 'original_synthesis',
    termEn: 'Ziwei transformation signals',
    summaryEn:
      'Summarizes natal and flying transformations using the selected school table. Signals describe chart structure and do not establish observed events.',
  },
  'kernel:boundary.solar_term_crossing': {
    clauseKey: 'kernel:boundary.solar_term_crossing',
    sourceWorkEn: 'Imperial Treatise on Calendar and Direction Selection',
    sourceBook: 'Qinding Xieji Bianfang Shu',
    eraOrAuthor: 'Qing Dynasty Imperial Commission (1741)',
    editionNote: 'Siku Quanshu public-domain edition; scholarly English summary',
    licenseBasis: 'public_domain',
    termEn: 'Solar Term Transition Window',
    summaryEn:
      'Timestamp falls near an exact solar-term boundary; verify both adjacent pillars against known life events.',
  },
  'kernel:boundary.zi_hour_crossing': {
    clauseKey: 'kernel:boundary.zi_hour_crossing',
    sourceWorkEn: 'Compendium of Three Destinies',
    sourceBook: 'Sanming Tonghui',
    eraOrAuthor: 'Wan Minying (Ming Dynasty)',
    editionNote: 'Siku Quanshu public-domain edition; scholarly English summary',
    licenseBasis: 'public_domain',
    termEn: 'Early/Late Zi-Hour Boundary',
    summaryEn:
      'Timestamp lies inside the 23:00-01:00 double-hour window where classical schools differ on day-pillar rollover.',
  },
  'kernel:alignment.spring_lichun_stagger': {
    clauseKey: 'kernel:alignment.spring_lichun_stagger',
    sourceWorkEn: 'Imperial Treatise on Calendar and Direction Selection',
    sourceBook: 'Qinding Xieji Bianfang Shu',
    eraOrAuthor: 'Qing Dynasty Imperial Commission (1741)',
    editionNote: 'Siku Quanshu public-domain edition; scholarly English summary',
    licenseBasis: 'public_domain',
    termEn: 'Spring Festival vs Lichun Stagger Window',
    summaryEn:
      'Lichun solar crossing and Lunar New Year fall on different dates; Bazi switches year at Lichun whereas Lunar systems switch at New Year.',
  },
  'ethics:medical_diagnosis_prohibited': {
    clauseKey: 'ethics:medical_diagnosis_prohibited',
    sourceWorkEn: 'Observability and Professional Ethics Standard',
    sourceBook: 'destiny-core Ethics and Observability Standard',
    eraOrAuthor: 'destiny-core Project Authors',
    editionNote: 'Original project ethics and clinical boundary specification',
    licenseBasis: 'original_synthesis',
    termEn: 'Clinical Medical Boundary',
    summaryEn:
      'Algorithmic metaphysical analysis must never substitute for evidence-based clinical diagnosis or medical care.',
  },
};

export const BUILTIN_CANON_EN_TABLE: Readonly<Record<string, CanonEntryEn>> = {
  ...BONE_WEIGHT_EN,
  ...KONGMING_EN,
  ...ZHUGE_EN,
  ...TEMPLE_LOTS_EN,
  ...attachProvenance(EXTENDED_DIVINATION_EN, {
    sourceBook: 'destiny-core v1.3 original structural specification',
    eraOrAuthor: 'destiny-core Project Authors',
    editionNote: 'Independent structural synthesis, version 1.',
    licenseBasis: 'original_synthesis',
  }),
  'mansion27:birth': {
    clauseKey: 'mansion27:birth',
    sourceBook: 'Sukuyokyo',
    eraOrAuthor: 'Tang Dynasty, Amoghavajra',
    editionNote: 'Original structural summary of public-domain rules; no modern commentary copied',
    licenseBasis: 'original_synthesis',
    sourceWorkEn: 'Sukuyokyo',
    termEn: 'mansion27:birth',
    summaryEn:
      'Lunar month full-moon anchors; nominal leap month repeated by explicit project convention.',
  },
  'mansion27:relation': {
    clauseKey: 'mansion27:relation',
    sourceBook: 'Sukuyokyo',
    eraOrAuthor: 'Tang Dynasty, Amoghavajra',
    editionNote: 'Original structural summary of public-domain rules; no modern commentary copied',
    licenseBasis: 'original_synthesis',
    sourceWorkEn: 'Sukuyokyo',
    termEn: 'mansion27:relation',
    summaryEn:
      'Three nines: directed roles repeat every nine positions; paired roles are reciprocal.',
  },
  'fengshui:bazhai_personal': {
    clauseKey: 'fengshui:bazhai_personal',
    sourceBook: 'Bazhai Mingjing',
    eraOrAuthor: 'Qing Dynasty',
    editionNote: 'Original structural summary of public-domain rules; no modern commentary copied',
    licenseBasis: 'original_synthesis',
    sourceWorkEn: 'Bazhai Mingjing',
    termEn: 'fengshui:bazhai_personal',
    summaryEn: 'Life gua and eight wandering-star directions; input year is the Lichun solar year.',
  },
  ...attachProvenance(TAIYI_EN, {
    sourceBook: 'Taiyi Jinjing Shijing & Taiyi Tongzong Baojian',
    eraOrAuthor: 'Wang Ximing (Tang Dynasty) / Xiaoshan Laoren (Yuan Dynasty)',
    editionNote: 'Siku Quanshu public-domain texts; English scholarly terminology',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(QIZHENG_EN, {
    sourceBook: 'Guolao Xingzong & Zhengshi Xing-an',
    eraOrAuthor: 'Lu Wei (Ming Dynasty) / Zheng Xicheng (Ming Dynasty)',
    editionNote: 'Siku Quanshu public-domain texts; English scholarly terminology',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(LIUREN_BIFA_EN, {
    sourceBook: 'Da Liuren Bifa Fu',
    eraOrAuthor: 'Ling Fuzhi (Song Dynasty)',
    editionNote: 'Public-domain classical verse; English scholarly summary',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(LIUREN_SYMBOLS_EN, {
    sourceBook: 'Da Liuren Zhinan & Rengui',
    eraOrAuthor: 'Chen Gongxian (Ming Dynasty) / Cheng Shuxun (Qing Dynasty)',
    editionNote: 'Public-domain classical manuals; English scholarly glossary',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(PHASE3_EN, {
    sourceBook: 'Zengshan Buyi / Qimen Tongzong / Shenshi Xuankong Xue / Xieji Bianfang Shu',
    eraOrAuthor: 'Yehe Laoren / Shen Zhureng / Qing Imperial Commission',
    editionNote: 'Public-domain classical texts; English scholarly summaries',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(SPRINT_B_EN, {
    sourceBook: 'destiny-core Cross-System Technical & Classical Boundary Notes',
    eraOrAuthor: 'destiny-core Project Authors',
    editionNote: 'Original English technical summaries grounded in public-domain classical theory',
    licenseBasis: 'original_synthesis',
  }),
  ...attachProvenance(FENGSHUI_PAIRS_EN, {
    sourceBook: 'Zibai Jue / Feixing Fu / Shenshi Xuankong Xue',
    eraOrAuthor: 'Shen Zhureng (Qing Dynasty) et al.',
    editionNote: 'Public-domain Xuankong 81 star-pair glossary in English',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(QIMEN_STEMS_EN, {
    sourceBook: 'Qimen Zhigui Vol. 5 (Shigan Keying)',
    eraOrAuthor: 'Zhu Haowen (Qing Dynasty)',
    editionNote: 'Public-domain stem-pair formation table; English scholarly glossary',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(PHASE2_EN, {
    sourceBook: 'destiny-core Cross-System Synthesis Reference',
    eraOrAuthor: 'destiny-core Project Authors',
    editionNote:
      'Original English synthesis annotations bridging Bazi, Ziwei, and Western Astrology',
    licenseBasis: 'original_synthesis',
  }),
  ...attachProvenance(ASTROLOGY_LABELS_EN, {
    sourceBook: 'Christian Astrology & Tetrabiblos',
    eraOrAuthor: 'William Lilly (1647) / Claudius Ptolemy (2nd c. CE)',
    editionNote: 'Public-domain classical Western astrology terminology',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(ZIWEI_CLASSICAL_EN, {
    sourceBook: 'Ziwei Doushu Quanshu',
    eraOrAuthor: 'Luo Hongxian (Ming Dynasty, attributed to Chen Xiyi)',
    editionNote: 'Wikisource public-domain vol. 2 edition; English scholarly glossary',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(ASTROLOGY_GEOMETRY_LABELS_EN, {
    sourceBook: 'Tetrabiblos & Christian Astrology',
    eraOrAuthor: 'Claudius Ptolemy (2nd c. CE) / William Lilly (1647)',
    editionNote: 'Public-domain aspect and geometric configuration terminology',
    licenseBasis: 'public_domain',
  }),
  ...BUILTIN_BOUNDARY_CLAUSES_EN,
  ...attachProvenance(QIONGTONG_WOOD_FIRE_EN, {
    sourceBook: 'Qiongtong Baojian (Lanjiang Wang)',
    eraOrAuthor: 'Yu Chuntai (Qing Dynasty)',
    editionNote: 'Public-domain Wood/Fire 48-grid treatise; English scholarly summary',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(QIONGTONG_EARTH_METAL_WATER_EN, {
    sourceBook: 'Qiongtong Baojian (Lanjiang Wang)',
    eraOrAuthor: 'Yu Chuntai (Qing Dynasty)',
    editionNote: 'Public-domain Earth/Metal/Water 72-grid treatise; English scholarly summary',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(ZIPING_PATTERNS_EN, {
    sourceBook: 'Ziping Zhenquan',
    eraOrAuthor: 'Shen Xiaozhan (Qing Dynasty)',
    editionNote: 'Public-domain classical pattern treatise; English scholarly summary',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(SANMING_SHENSHA_AND_SYSTEM_EN, {
    sourceBook: 'Sanming Tonghui',
    eraOrAuthor: 'Wan Minying (Ming Dynasty)',
    editionNote: 'Siku Quanshu public-domain edition; English scholarly summary',
    licenseBasis: 'public_domain',
  }),
  ...attachProvenance(SANMING_JIAZI_60_EN, {
    sourceBook: 'Sanming Tonghui (60 Jiazi Day Pillars)',
    eraOrAuthor: 'Wan Minying (Ming Dynasty)',
    editionNote: 'Siku Quanshu public-domain 60 Jiazi glossary in English',
    licenseBasis: 'public_domain',
  }),
};

function synthesizeParametricFallbackEn(clauseKey: ClauseKey): CanonEntryEn | undefined {
  if (
    clauseKey.startsWith('bazi:static.personality.outer_') ||
    clauseKey.startsWith('bazi:static.personality.inner_')
  ) {
    return {
      clauseKey,
      sourceWorkEn: 'True Principles of Ziping (Ziping Zhenquan)',
      sourceBook: 'Ziping Zhenquan',
      eraOrAuthor: 'Shen Xiaozhan (Qing Dynasty)',
      editionNote: 'Original parametric English summary derived from public-domain Ten-God rules',
      licenseBasis: 'original_synthesis',
      termEn: 'Outer vs Inner Ten-God Temperament',
      summaryEn:
        'Exposed heavenly stems reflect outward social style, whereas Day-Branch and Month-Commander hidden stems reflect inner core disposition.',
    };
  }
  if (clauseKey.startsWith('bazi:static.career.')) {
    return {
      clauseKey,
      sourceWorkEn: 'Compendium of Three Destinies (Sanming Tonghui)',
      sourceBook: 'Sanming Tonghui',
      eraOrAuthor: 'Wan Minying (Ming Dynasty)',
      editionNote: 'Original parametric English summary derived from public-domain career theory',
      licenseBasis: 'original_synthesis',
      termEn: 'B6-Anchored Career and Wealth Mode',
      summaryEn:
        'Aligns recommended industries strictly with B6 useful elements while evaluating wealth-acquisition mode and vault state.',
    };
  }
  if (clauseKey.startsWith('bazi:naming.')) {
    return {
      clauseKey,
      sourceWorkEn: 'Exhaustive Treasury of Elemental Mastery (Qiongtong Baojian)',
      sourceBook: 'Qiongtong Baojian',
      eraOrAuthor: 'Yu Chuntai (Qing Dynasty)',
      editionNote:
        'Original parametric English naming summary anchored to B6 useful-god arbitration',
      licenseBasis: 'original_synthesis',
      termEn: 'B6-Anchored Naming Alignment',
      summaryEn:
        'Selects character radicals and elemental flow strictly by B6 arbitrated useful gods and climate tuning rather than naive missing-element replenishment.',
    };
  }
  if (clauseKey.startsWith('bazi:relation.') || clauseKey.startsWith('primitives:')) {
    return {
      clauseKey,
      sourceWorkEn: 'Deep Ocean of Ziping (Yuanhai Ziping)',
      sourceBook: 'Yuanhai Ziping',
      eraOrAuthor: 'Xu Sheng (Song Dynasty)',
      editionNote: 'Original parametric English summary of classical stem/branch interactions',
      licenseBasis: 'original_synthesis',
      termEn: 'Ganzhi Relational Lifecycle Edge',
      summaryEn:
        'Evaluates stem and branch interaction across positional distance and seasonal catalysis into ACTIVE, TRANSFORMED, BLOCKED, or CONDITIONAL state.',
    };
  }
  if (clauseKey.startsWith('bazi:rectify.')) {
    return {
      clauseKey,
      sourceWorkEn: 'Compendium of Three Destinies (Sanming Tonghui)',
      sourceBook: 'Sanming Tonghui',
      eraOrAuthor: 'Wan Minying (Ming Dynasty)',
      editionNote: 'Original parametric English rectification prompt',
      licenseBasis: 'original_synthesis',
      termEn: 'Shichen Birth-Hour Rectification Prompt',
      summaryEn:
        'Cross-checks candidate birth-hour pattern and palace traits against verifiable historical life milestones.',
    };
  }
  return undefined;
}

export function createCanonEnLoader(
  extraEntries?: Readonly<Record<string, CanonEntryEn>>,
): CanonEnLoader {
  if (extraEntries) {
    for (const entry of Object.values(extraEntries)) {
      validateCanonProvenance(entry);
    }
  }
  const table: Record<string, CanonEntryEn> = {
    ...BUILTIN_CANON_EN_TABLE,
    ...extraEntries,
  };
  return {
    lookup(clauseKey: ClauseKey): CanonEntryEn | undefined {
      return table[clauseKey] ?? synthesizeParametricFallbackEn(clauseKey);
    },
    keys(): readonly ClauseKey[] {
      return Object.keys(table) as ClauseKey[];
    },
  };
}

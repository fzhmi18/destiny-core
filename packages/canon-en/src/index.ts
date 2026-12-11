import { SPRINT_B_EN } from './registries/sprint-b.registry.js';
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

export interface CanonEntryEn {
  readonly interpretationStatus?: 'structural_only' | 'source_verified' | 'pending_collation';
  readonly clauseKey: ClauseKey;
  readonly sourceWorkEn: string;
  readonly publicDomainVerified: true;
  readonly termEn: string;
  readonly summaryEn: string;
}

export interface CanonEnLoader {
  lookup(clauseKey: ClauseKey): CanonEntryEn | undefined;
  keys(): readonly ClauseKey[];
}

const BUILTIN_BOUNDARY_CLAUSES_EN: Readonly<Record<string, CanonEntryEn>> = {
  'kernel:boundary.solar_term_crossing': {
    clauseKey: 'kernel:boundary.solar_term_crossing',
    sourceWorkEn: 'Imperial Treatise on Calendar and Direction Selection',
    publicDomainVerified: true,
    termEn: 'Solar Term Transition Window',
    summaryEn:
      'Timestamp falls near an exact solar-term boundary; verify both adjacent pillars against known life events.',
  },
  'kernel:boundary.zi_hour_crossing': {
    clauseKey: 'kernel:boundary.zi_hour_crossing',
    sourceWorkEn: 'Compendium of Three Destinies',
    publicDomainVerified: true,
    termEn: 'Early/Late Zi-Hour Boundary',
    summaryEn:
      'Timestamp lies inside the 23:00-01:00 double-hour window where classical schools differ on day-pillar rollover.',
  },
  'kernel:alignment.spring_lichun_stagger': {
    clauseKey: 'kernel:alignment.spring_lichun_stagger',
    sourceWorkEn: 'Imperial Treatise on Calendar and Direction Selection',
    publicDomainVerified: true,
    termEn: 'Spring Festival vs Lichun Stagger Window',
    summaryEn:
      'Lichun solar crossing and Lunar New Year fall on different dates; Bazi switches year at Lichun whereas Lunar systems switch at New Year.',
  },
  'ethics:medical_diagnosis_prohibited': {
    clauseKey: 'ethics:medical_diagnosis_prohibited',
    sourceWorkEn: 'Observability and Professional Ethics Standard',
    publicDomainVerified: true,
    termEn: 'Clinical Medical Boundary',
    summaryEn:
      'Algorithmic metaphysical analysis must never substitute for evidence-based clinical diagnosis or medical care.',
  },
};

export const BUILTIN_CANON_EN_TABLE: Readonly<Record<string, CanonEntryEn>> = {
  ...TAIYI_EN,
  ...QIZHENG_EN,
  ...LIUREN_BIFA_EN,
  ...LIUREN_SYMBOLS_EN,
  ...PHASE3_EN,
  ...SPRINT_B_EN,
  ...FENGSHUI_PAIRS_EN,
  ...QIMEN_STEMS_EN,
  ...PHASE2_EN,
  ...ASTROLOGY_LABELS_EN,
  ...ZIWEI_CLASSICAL_EN,
  ...ASTROLOGY_GEOMETRY_LABELS_EN,
  ...BUILTIN_BOUNDARY_CLAUSES_EN,
  ...QIONGTONG_WOOD_FIRE_EN,
  ...QIONGTONG_EARTH_METAL_WATER_EN,
  ...ZIPING_PATTERNS_EN,
  ...SANMING_SHENSHA_AND_SYSTEM_EN,
  ...SANMING_JIAZI_60_EN,
};

function synthesizeParametricFallbackEn(clauseKey: ClauseKey): CanonEntryEn | undefined {
  if (
    clauseKey.startsWith('bazi:static.personality.outer_') ||
    clauseKey.startsWith('bazi:static.personality.inner_')
  ) {
    return {
      clauseKey,
      sourceWorkEn: 'True Principles of Ziping (Ziping Zhenquan)',
      publicDomainVerified: true,
      termEn: 'Outer vs Inner Ten-God Temperament',
      summaryEn:
        'Exposed heavenly stems reflect outward social style, whereas Day-Branch and Month-Commander hidden stems reflect inner core disposition.',
    };
  }
  if (clauseKey.startsWith('bazi:static.career.')) {
    return {
      clauseKey,
      sourceWorkEn: 'Compendium of Three Destinies (Sanming Tonghui)',
      publicDomainVerified: true,
      termEn: 'B6-Anchored Career and Wealth Mode',
      summaryEn:
        'Aligns recommended industries strictly with B6 useful elements while evaluating wealth-acquisition mode and vault state.',
    };
  }
  if (clauseKey.startsWith('bazi:naming.')) {
    return {
      clauseKey,
      sourceWorkEn: 'Exhaustive Treasury of Elemental Mastery (Qiongtong Baojian)',
      publicDomainVerified: true,
      termEn: 'B6-Anchored Naming Alignment',
      summaryEn:
        'Selects character radicals and elemental flow strictly by B6 arbitrated useful gods and climate tuning rather than naive missing-element replenishment.',
    };
  }
  if (clauseKey.startsWith('bazi:relation.') || clauseKey.startsWith('primitives:')) {
    return {
      clauseKey,
      sourceWorkEn: 'Deep Ocean of Ziping (Yuanhai Ziping)',
      publicDomainVerified: true,
      termEn: 'Ganzhi Relational Lifecycle Edge',
      summaryEn:
        'Evaluates stem and branch interaction across positional distance and seasonal catalysis into ACTIVE, TRANSFORMED, BLOCKED, or CONDITIONAL state.',
    };
  }
  if (clauseKey.startsWith('bazi:rectify.')) {
    return {
      clauseKey,
      sourceWorkEn: 'Compendium of Three Destinies (Sanming Tonghui)',
      publicDomainVerified: true,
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

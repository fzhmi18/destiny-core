import { getBranchMeta, getStemMeta, type Wuxing } from '../../../primitives/index.js';
import type { RuleProfile } from '../../../types/index.js';
import {
  GUCHEN_GUASU_BY_YEAR_BRANCH,
  GUOYIN_BY_STEM,
  JINYU_BY_STEM,
  KUIGANG_GANZHI_SET,
  LUSHEN_BY_STEM,
  makeShenshaRef,
  SHI_E_DABAI_GANZHI_SET,
  TAIJI_BY_STEM,
  TIANDE_BY_MONTH_BRANCH,
  TIANYI_GUIREN_TABLES,
  TRIAD_SHENSHA_BY_BRANCH,
  WENCHANG_BY_STEM,
  XUETANG_CIGUAN_BY_NAYIN_WUXING,
  YANGREN_BY_STEM,
  YINCHA_YANGCUO_GANZHI_SET,
  YUEDE_STEM_BY_MONTH_BRANCH,
  type TriadShenshaRow,
} from '../registries/shensha.registry.js';
import type {
  B1NatalChartPayload,
  B6UsefulGodPayload,
  B7ShenshaPayload,
  BaziPillarSlot,
  NatalPillarDetail,
  ShenshaHit,
} from '../types.js';

const SLOT_ORDER: readonly BaziPillarSlot[] = ['year', 'month', 'day', 'hour'];

const DAY_OR_YEAR_STEM_MAP_SPECS: readonly {
  readonly code: string;
  readonly table: Readonly<Record<number, number>>;
  readonly useYearStem: boolean;
  readonly nature: ShenshaHit['baseNature'];
}[] = [
  { code: 'wenchang_guiren', table: WENCHANG_BY_STEM, useYearStem: true, nature: 'auspicious' },
  { code: 'lushen', table: LUSHEN_BY_STEM, useYearStem: false, nature: 'auspicious' },
  { code: 'yangren', table: YANGREN_BY_STEM, useYearStem: false, nature: 'mixed' },
  { code: 'jinyu', table: JINYU_BY_STEM, useYearStem: false, nature: 'auspicious' },
  { code: 'guoyin_guiren', table: GUOYIN_BY_STEM, useYearStem: true, nature: 'auspicious' },
];

const TRIAD_SPECS: readonly {
  readonly key: keyof TriadShenshaRow;
  readonly nature: ShenshaHit['baseNature'];
}[] = [
  { key: 'yima', nature: 'mixed' },
  { key: 'taohua', nature: 'mixed' },
  { key: 'huagai', nature: 'mixed' },
  { key: 'jiangxing', nature: 'auspicious' },
  { key: 'jiesha', nature: 'inauspicious' },
  { key: 'zaisha', nature: 'inauspicious' },
  { key: 'wangshen', nature: 'inauspicious' },
];

function resolveElementOverlay(
  baseNature: ShenshaHit['baseNature'],
  targetWx: Wuxing,
  b6: B6UsefulGodPayload,
): ShenshaHit['elementOverlay'] {
  const tier = b6.elementTiers[targetWx];
  const isFav = tier === 'useful_primary' || tier === 'favorable_joy';
  const isTaboo = tier === 'unfavorable_ji' || tier === 'enemy_chou';
  if (isFav) {
    return baseNature === 'inauspicious' ? 'tempered_by_useful' : 'amplified_by_useful';
  }
  if (isTaboo) {
    return baseNature === 'auspicious' ? 'tempered_by_useful' : 'aggravated_by_taboo';
  }
  return 'neutral';
}

function buildHit(params: {
  readonly code: string;
  readonly slot: BaziPillarSlot;
  readonly basis: ShenshaHit['lookupBasis'];
  readonly nature: ShenshaHit['baseNature'];
  readonly targetWx: Wuxing;
  readonly b6: B6UsefulGodPayload;
  readonly placementTag?: 'wall_inside' | 'wall_outside';
}): ShenshaHit {
  return {
    shenshaCode: params.code,
    slot: params.slot,
    lookupBasis: params.basis,
    baseNature: params.nature,
    elementOverlay: resolveElementOverlay(params.nature, params.targetWx, params.b6),
    ...(params.placementTag !== undefined ? { placementTag: params.placementTag } : {}),
    confidence: 'heuristic',
    ruleRef: makeShenshaRef(params.code),
    clauseKey: `bazi:shensha.${params.code}`,
  };
}

function collectStemAnchoredShensha(
  activePillars: readonly NatalPillarDetail[],
  dayStem: number,
  yearStem: number,
  profile: RuleProfile,
  b6: B6UsefulGodPayload,
): ShenshaHit[] {
  const hits: ShenshaHit[] = [];
  const guirenMap = TIANYI_GUIREN_TABLES[profile.primitives.guirenTable];
  const guirenSet = new Set([...(guirenMap[dayStem] ?? []), ...(guirenMap[yearStem] ?? [])]);
  const taijiSet = new Set([...(TAIJI_BY_STEM[dayStem] ?? []), ...(TAIJI_BY_STEM[yearStem] ?? [])]);

  for (const p of activePillars) {
    const bIdx = p.indices.branchIndex;
    const bWx = getBranchMeta(bIdx).wuxing;

    if (guirenSet.has(bIdx)) {
      hits.push(
        buildHit({
          code: 'tianyi_guiren',
          slot: p.slot,
          basis: 'day_stem',
          nature: 'auspicious',
          targetWx: bWx,
          b6,
        }),
      );
    }
    if (taijiSet.has(bIdx)) {
      hits.push(
        buildHit({
          code: 'taiji_guiren',
          slot: p.slot,
          basis: 'day_stem',
          nature: 'auspicious',
          targetWx: bWx,
          b6,
        }),
      );
    }
    for (const spec of DAY_OR_YEAR_STEM_MAP_SPECS) {
      const matched =
        bIdx === spec.table[dayStem] || (spec.useYearStem && bIdx === spec.table[yearStem]);
      if (matched) {
        hits.push(
          buildHit({
            code: spec.code,
            slot: p.slot,
            basis: 'day_stem',
            nature: spec.nature,
            targetWx: bWx,
            b6,
          }),
        );
      }
    }
  }
  return hits;
}

function appendTiandeYuedeHits(
  p: NatalPillarDetail,
  monthBranch: number,
  b6: B6UsefulGodPayload,
  hits: ShenshaHit[],
): void {
  const sIdx = p.indices.stemIndex;
  const bIdx = p.indices.branchIndex;
  const sWx = getStemMeta(sIdx).wuxing;
  const bWx = getBranchMeta(bIdx).wuxing;

  const tiande = TIANDE_BY_MONTH_BRANCH[monthBranch];
  if (tiande) {
    const val = tiande.kind === 'stem' ? sIdx : bIdx;
    const wx = tiande.kind === 'stem' ? sWx : bWx;
    if (val === tiande.index) {
      hits.push(
        buildHit({
          code: 'tiande_guiren',
          slot: p.slot,
          basis: 'month_branch',
          nature: 'auspicious',
          targetWx: wx,
          b6,
        }),
      );
    } else if (val === tiande.heIndex) {
      hits.push(
        buildHit({
          code: 'tiande_he',
          slot: p.slot,
          basis: 'month_branch',
          nature: 'auspicious',
          targetWx: wx,
          b6,
        }),
      );
    }
  }

  const yuedeStem = YUEDE_STEM_BY_MONTH_BRANCH[monthBranch] ?? 2;
  if (sIdx === yuedeStem) {
    hits.push(
      buildHit({
        code: 'yuede_guiren',
        slot: p.slot,
        basis: 'month_branch',
        nature: 'auspicious',
        targetWx: sWx,
        b6,
      }),
    );
  } else if (sIdx === (yuedeStem + 5) % 10) {
    hits.push(
      buildHit({
        code: 'yuede_he',
        slot: p.slot,
        basis: 'month_branch',
        nature: 'auspicious',
        targetWx: sWx,
        b6,
      }),
    );
  }
}

function collectMonthAndScholarShensha(
  b1: B1NatalChartPayload,
  activePillars: readonly NatalPillarDetail[],
  b6: B6UsefulGodPayload,
): ShenshaHit[] {
  const hits: ShenshaHit[] = [];
  const monthBranch = b1.pillars.month.indices.branchIndex;
  const tianyiDocBranch = (monthBranch + 11) % 12;
  const xcYear = XUETANG_CIGUAN_BY_NAYIN_WUXING[b1.pillars.year.nayinWuxing];

  for (const p of activePillars) {
    appendTiandeYuedeHits(p, monthBranch, b6, hits);
    const bIdx = p.indices.branchIndex;
    const bWx = getBranchMeta(bIdx).wuxing;
    if (bIdx === tianyiDocBranch) {
      hits.push(
        buildHit({
          code: 'tianyi_doctor',
          slot: p.slot,
          basis: 'month_branch',
          nature: 'auspicious',
          targetWx: bWx,
          b6,
        }),
      );
    }
    if (p.slot !== 'year' && bIdx === xcYear.xuetangBranch) {
      hits.push(
        buildHit({
          code: 'xuetang',
          slot: p.slot,
          basis: 'nayin_stem',
          nature: 'auspicious',
          targetWx: bWx,
          b6,
        }),
      );
    }
    if (p.slot !== 'year' && bIdx === xcYear.ciguanBranch) {
      hits.push(
        buildHit({
          code: 'ciguan',
          slot: p.slot,
          basis: 'nayin_stem',
          nature: 'auspicious',
          targetWx: bWx,
          b6,
        }),
      );
    }
  }
  return hits;
}

function appendTriadHitsForPillar(
  p: NatalPillarDetail,
  yearTriad: TriadShenshaRow | undefined,
  dayTriad: TriadShenshaRow | undefined,
  b6: B6UsefulGodPayload,
  hits: ShenshaHit[],
): void {
  const bIdx = p.indices.branchIndex;
  const bWx = getBranchMeta(bIdx).wuxing;
  const placementTag = p.slot === 'hour' ? ('wall_outside' as const) : ('wall_inside' as const);

  for (const spec of TRIAD_SPECS) {
    const hitYear = Boolean(yearTriad && p.slot !== 'year' && yearTriad[spec.key] === bIdx);
    const hitDay = Boolean(dayTriad && p.slot !== 'day' && dayTriad[spec.key] === bIdx);
    if (hitYear || hitDay) {
      hits.push(
        buildHit({
          code: spec.key,
          slot: p.slot,
          basis: 'year_or_day_branch',
          nature: spec.nature,
          targetWx: bWx,
          b6,
          ...(spec.key === 'taohua' ? { placementTag } : {}),
        }),
      );
    }
  }
}

function collectTriadAndYearBranchShensha(
  b1: B1NatalChartPayload,
  activePillars: readonly NatalPillarDetail[],
  b6: B6UsefulGodPayload,
): ShenshaHit[] {
  const hits: ShenshaHit[] = [];
  const yearBranch = b1.pillars.year.indices.branchIndex;
  const dayBranch = b1.pillars.day.indices.branchIndex;
  const yearTriad = TRIAD_SHENSHA_BY_BRANCH[yearBranch];
  const dayTriad = TRIAD_SHENSHA_BY_BRANCH[dayBranch];
  const hongluan = (3 - yearBranch + 12) % 12;
  const gugu = GUCHEN_GUASU_BY_YEAR_BRANCH[yearBranch] ?? { guchen: -1, guasu: -1 };

  const yearOnlyChecks = [
    { code: 'hongluan', target: hongluan, nature: 'auspicious' as const },
    { code: 'tianxi', target: (hongluan + 6) % 12, nature: 'auspicious' as const },
    { code: 'guchen', target: gugu.guchen, nature: 'inauspicious' as const },
    { code: 'guasu', target: gugu.guasu, nature: 'inauspicious' as const },
  ];

  for (const p of activePillars) {
    appendTriadHitsForPillar(p, yearTriad, dayTriad, b6, hits);
    if (p.slot === 'year') {
      continue;
    }
    const bIdx = p.indices.branchIndex;
    const bWx = getBranchMeta(bIdx).wuxing;
    for (const yc of yearOnlyChecks) {
      if (bIdx === yc.target) {
        hits.push(
          buildHit({
            code: yc.code,
            slot: p.slot,
            basis: 'year_branch',
            nature: yc.nature,
            targetWx: bWx,
            b6,
          }),
        );
      }
    }
  }
  return hits;
}

export function evaluateB7Shensha(params: {
  readonly b1: B1NatalChartPayload;
  readonly b6: B6UsefulGodPayload;
  readonly profile: RuleProfile;
}): B7ShenshaPayload {
  const { b1, b6, profile } = params;
  const activePillars = SLOT_ORDER.flatMap((s) => (b1.pillars[s] ? [b1.pillars[s]] : []));
  const dayStem = b1.pillars.day.indices.stemIndex;
  const yearStem = b1.pillars.year.indices.stemIndex;
  const dayGz = b1.pillars.day.indices.ganzhiIndex;
  const dayBranchWx = getBranchMeta(b1.pillars.day.indices.branchIndex).wuxing;

  const hits: ShenshaHit[] = [
    ...collectStemAnchoredShensha(activePillars, dayStem, yearStem, profile, b6),
    ...collectMonthAndScholarShensha(b1, activePillars, b6),
    ...collectTriadAndYearBranchShensha(b1, activePillars, b6),
  ];

  const voidSlots = new Set([
    ...b1.xunkong.day.slotHits.map((h) => h.slot),
    ...b1.xunkong.year.slotHits.map((h) => h.slot),
  ]);
  for (const slot of voidSlots) {
    const p = b1.pillars[slot];
    if (p) {
      hits.push(
        buildHit({
          code: 'kongwang',
          slot,
          basis: 'xunkong',
          nature: 'mixed',
          targetWx: getBranchMeta(p.indices.branchIndex).wuxing,
          b6,
        }),
      );
    }
  }

  const dayPillarSets: readonly {
    readonly code: string;
    readonly set: ReadonlySet<number>;
    readonly nature: ShenshaHit['baseNature'];
  }[] = [
    { code: 'kuigang', set: KUIGANG_GANZHI_SET, nature: 'mixed' },
    { code: 'shi_e_dabai', set: SHI_E_DABAI_GANZHI_SET, nature: 'inauspicious' },
    { code: 'yincha_yangcuo', set: YINCHA_YANGCUO_GANZHI_SET, nature: 'inauspicious' },
  ];
  for (const dp of dayPillarSets) {
    if (dp.set.has(dayGz)) {
      hits.push(
        buildHit({
          code: dp.code,
          slot: 'day',
          basis: 'day_pillar',
          nature: dp.nature,
          targetWx: dayBranchWx,
          b6,
        }),
      );
    }
  }

  const bySlot: Record<BaziPillarSlot, string[]> = { year: [], month: [], day: [], hour: [] };
  for (const h of hits) {
    if (!bySlot[h.slot].includes(h.shenshaCode)) {
      bySlot[h.slot].push(h.shenshaCode);
    }
  }
  return { hits, bySlot, confidence: 'heuristic' };
}

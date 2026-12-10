import {
  getWuxingInteraction,
  WUXING_ORDER,
  type ShishenCode,
  type Wuxing,
} from '../../../primitives/index.js';
import { ZIPING_PATTERN_REGISTRY } from '../registries/ziping-patterns.registry.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationsZuogongPayload,
  B4StrengthPayload,
  B5PatternPayload,
  BaziPatternCode,
  BaziPillarSlot,
  PatternLifecycleStatus,
  PatternPurityGrade,
} from '../types.js';

const HUAQI_CODE_BY_WUXING: Readonly<Record<Wuxing, BaziPatternCode>> = {
  earth: 'huaqi_earth',
  metal: 'huaqi_metal',
  water: 'huaqi_water',
  wood: 'huaqi_wood',
  fire: 'huaqi_fire',
};

const DOMINANT_CODE_BY_WUXING: Readonly<Record<Wuxing, BaziPatternCode>> = {
  wood: 'quzhi_wood',
  fire: 'yanshang_fire',
  earth: 'jiase_earth',
  metal: 'congge_metal',
  water: 'runxia_water',
};

const REGULAR_EIGHT_SET: ReadonlySet<ShishenCode> = new Set([
  'zhengguan',
  'qisha',
  'zhengcai',
  'piancai',
  'zhengyin',
  'pianyin',
  'shishen',
  'shangguan',
]);

function detectHuaqiPattern(
  dmWuxing: Wuxing,
  b3: B3RelationsZuogongPayload,
  b4: B4StrengthPayload,
): BaziPatternCode | null {
  if (b4.rootSupportScore > 5.5) {
    return null;
  }
  const dmWuhe = b3.relations.find(
    (r) =>
      r.relationType === 'STEM_WUHE' &&
      r.state === 'TRANSFORMED' &&
      r.participantSlots.includes('day') &&
      r.targetWuxing !== undefined,
  );
  if (!dmWuhe?.targetWuxing) {
    return null;
  }
  const target = dmWuhe.targetWuxing;
  const rawController = WUXING_ORDER.filter(
    (w) => getWuxingInteraction(w, target) === 'controls',
  ).reduce((acc, w) => acc + b4.effectiveWuxingScores[w], 0);
  // Exclude Day Master's own 8.0 baseline when DM itself is the stem fusing into target (e.g. Jia-Ji -> Earth, Gui-Wu -> Fire)
  const dmSelfOffset = getWuxingInteraction(dmWuxing, target) === 'controls' ? 8.0 : 0;
  return rawController - dmSelfOffset <= 10.0 ? HUAQI_CODE_BY_WUXING[target] : null;
}

function detectDominantOrFollowPattern(
  b2: B2ShishenSilingPayload,
  b4: B4StrengthPayload,
): BaziPatternCode | null {
  const counts = b2.shishenCounts;
  const caiTotal = counts.zhengcai + counts.piancai;
  const guanShaTotal = counts.zhengguan + counts.qisha;
  const shiShangTotal = counts.shishen + counts.shangguan;

  const exposed = collectExposedNonDmGods(b2);
  const hasExposedBreaker = (['zhengguan', 'qisha', 'zhengcai', 'piancai'] as const).some((g) =>
    exposed.has(g),
  );

  if (
    b4.strengthBand === 'extreme_strong' &&
    !hasExposedBreaker &&
    guanShaTotal <= 1.0 &&
    caiTotal <= 1.0
  ) {
    return DOMINANT_CODE_BY_WUXING[b2.dayMasterWuxing];
  }

  if (b4.strengthBand === 'extreme_weak') {
    const otherSum = caiTotal + guanShaTotal + shiShangTotal;
    if (otherSum <= 0) {
      return 'cong_shi';
    }
    if (caiTotal / otherSum >= 0.46) {
      return 'cong_cai';
    }
    if (guanShaTotal / otherSum >= 0.46) {
      return 'cong_sha';
    }
    if (shiShangTotal / otherSum >= 0.46) {
      return 'cong_er';
    }
    return 'cong_shi';
  }
  return null;
}

function detectDualElementPattern(b4: B4StrengthPayload): BaziPatternCode | null {
  const sorted = [...WUXING_ORDER].map((w) => b4.effectiveWuxingScores[w]).sort((a, b) => b - a);
  const total = sorted.reduce((acc, v) => acc + v, 0);
  if (total <= 0) {
    return null;
  }
  const top1 = sorted[0] ?? 0;
  const top2 = sorted[1] ?? 0;
  if ((top1 + top2) / total >= 0.88 && top2 / total >= 0.3) {
    return 'liang_shen_cheng_xiang';
  }
  return null;
}

function collectExposedNonDmGods(b2: B2ShishenSilingPayload): ReadonlySet<ShishenCode> {
  const exposed = new Set<ShishenCode>();
  const stemSlots: readonly BaziPillarSlot[] = ['year', 'month', 'hour'];
  for (const s of stemSlots) {
    const info = b2.pillarShishen[s];
    if (info && info.stemShishen !== 'day_master') {
      exposed.add(info.stemShishen);
    }
  }
  return exposed;
}

function detectMonthRegularOrLuJie(
  b1: B1NatalChartPayload,
  b2: B2ShishenSilingPayload,
): BaziPatternCode {
  const exposedGods = collectExposedNonDmGods(b2);
  const monthInfo = b2.pillarShishen.month;
  const monthHidden = monthInfo ? monthInfo.hiddenStems : [];

  const matchedExposed = monthHidden.find(
    (h) => REGULAR_EIGHT_SET.has(h.shishen) && exposedGods.has(h.shishen),
  );
  if (matchedExposed) {
    return matchedExposed.shishen as BaziPatternCode;
  }

  const firstHidden = monthHidden[0];
  const primaryGod: ShishenCode = firstHidden ? firstHidden.shishen : 'bijian';
  if (primaryGod === 'bijian' || b1.pillars.month.dayMasterChangsheng === 'linguan') {
    return 'jianlu';
  }
  return primaryGod === 'jiecai' ? 'yuejie' : (primaryGod as BaziPatternCode);
}

function hasActiveMonthRelation(
  b3: B3RelationsZuogongPayload,
  types: readonly string[],
  allowConditional: boolean,
): boolean {
  return b3.relations.some(
    (r) =>
      types.includes(r.relationType) &&
      (allowConditional ? r.state !== 'BLOCKED' : r.state === 'ACTIVE') &&
      r.participantSlots.includes('month'),
  );
}

function evaluateBreakAndRescue(
  code: BaziPatternCode,
  b2: B2ShishenSilingPayload,
  b3: B3RelationsZuogongPayload,
): {
  readonly status: PatternLifecycleStatus;
  readonly purityGrade: PatternPurityGrade;
  readonly breakingFactors: readonly string[];
  readonly rescueFactors: readonly string[];
} {
  const spec = ZIPING_PATTERN_REGISTRY[code];
  const counts = b2.shishenCounts;
  const breakingFactors = spec.breakingShishen
    .filter((brk) => counts[brk] >= 0.95)
    .map((brk) => `breaker:${brk}`);

  const monthClashed =
    spec.category === 'regular_eight' && hasActiveMonthRelation(b3, ['BRANCH_LIUCHONG'], false);
  if (monthClashed) {
    breakingFactors.push('breaker:month_branch_clashed');
  }

  const rescueFactors =
    breakingFactors.length === 0
      ? []
      : [
          ...spec.rescueShishen.filter((rsc) => counts[rsc] >= 0.9).map((rsc) => `rescue:${rsc}`),
          ...(monthClashed && hasActiveMonthRelation(b3, ['BRANCH_LIUHE', 'BRANCH_SANHE'], true)
            ? ['rescue:harmony_resolves_month_clash']
            : []),
        ];

  if (breakingFactors.length === 0) {
    const hasMinister = spec.ministerShishen.some((m) => counts[m] >= 0.85);
    return hasMinister
      ? { status: 'FORMED', purityGrade: 'pure_high', breakingFactors, rescueFactors }
      : { status: 'STRAINED', purityGrade: 'mixed_ordinary', breakingFactors, rescueFactors };
  }
  return rescueFactors.length > 0
    ? { status: 'RESCUED', purityGrade: 'medium_clear', breakingFactors, rescueFactors }
    : { status: 'BROKEN', purityGrade: 'broken_unrescued', breakingFactors, rescueFactors };
}

export function evaluateB5ZipingPattern(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b4: B4StrengthPayload;
}): B5PatternPayload {
  const { b1, b2, b3, b4 } = params;
  const patternCode =
    detectHuaqiPattern(b2.dayMasterWuxing, b3, b4) ??
    detectDominantOrFollowPattern(b2, b4) ??
    detectDualElementPattern(b4) ??
    detectMonthRegularOrLuJie(b1, b2);

  const spec = ZIPING_PATTERN_REGISTRY[patternCode];
  const { status, purityGrade, breakingFactors, rescueFactors } = evaluateBreakAndRescue(
    patternCode,
    b2,
    b3,
  );

  const isFollowOrDominant =
    spec.category === 'follow' || spec.category === 'dominant' || spec.category === 'transform';

  const statusClause =
    status === 'FORMED'
      ? spec.formedClauseKey
      : status === 'RESCUED'
        ? spec.rescuedClauseKey
        : status === 'BROKEN'
          ? spec.brokenClauseKey
          : spec.formedClauseKey;

  return {
    patternCode,
    category: spec.category,
    anchorShishen: spec.defaultAnchor,
    status,
    purityGrade,
    ministerShishen: spec.ministerShishen,
    breakingFactors,
    rescueFactors,
    isFollowOrDominant,
    clauseKeys: [statusClause],
  };
}

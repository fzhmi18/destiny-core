import { DestinyValidationError } from '../../types/errors.js';
import {
  applyAnnualOverlay,
  effectiveRelations,
  overlayRelationShift,
  overlayThemeShift,
} from '../kline/overlay.js';
import type { DestinyGraph } from '../../graph/types.js';
import {
  detectBranchBanheOrGonghe,
  detectBranchLiuhe,
  detectBranchPairXing,
  detectPillarFanyin,
  detectStemWuhe,
  getWuxingInteraction,
  isBranchLiuchong,
  isBranchLiuhai,
  WUXING_ORDER,
  type Wuxing,
} from '../../primitives/index.js';
import {
  compileNatalDynamicContext,
  evaluateAnnualDynamicLuck,
  TIANYI_GUIREN_TABLES,
  type B1NatalChartPayload,
  type B2ShishenSilingPayload,
  type B3RelationsZuogongPayload,
  type B4StrengthPayload,
  type B5PatternPayload,
  type B6UsefulGodPayload,
  type B7ShenshaPayload,
} from '../../systems/bazi/index.js';
import type { ClauseKey } from '../../types/index.js';

export type SynastryModelMode = 'romance' | 'partnership';

export interface SynastryDimensionBreakdown {
  readonly usefulGodComplementarity: number;
  readonly dayPillarResonance: number;
  readonly structureAndTemperament: number;
  readonly nayinAndShensha: number;
  readonly futureLuckTrajectory: number;
}

export interface FutureSynastryYearPoint {
  readonly yearOffset: number;
  readonly gregorianYear: number;
  readonly ageA: number;
  readonly ageB: number;
  readonly scoreA: number;
  readonly scoreB: number;
  readonly syncIndex: number;
  readonly jointComposite: number;
  readonly regime:
    'joint_golden_peak' | 'complementary_hedge' | 'joint_headwind_risk' | 'steady_co_march';
}

export interface BaziSynastryReport {
  readonly mode: SynastryModelMode;
  readonly totalScore: number;
  readonly confidence: 'heuristic';
  readonly anchoredToB6Pair: readonly [Wuxing, Wuxing];
  readonly breakdown: SynastryDimensionBreakdown;
  readonly dayPillarSignals: readonly string[];
  readonly nayinShenshaSignals: readonly string[];
  readonly future50YearCurve: readonly FutureSynastryYearPoint[];
  readonly summaryStats: {
    readonly goldenPeakYearsCount: number;
    readonly complementaryHedgeYearsCount: number;
    readonly headwindRiskYearsCount: number;
    readonly averageSyncIndex: number;
  };
  readonly clauseKeys: readonly ClauseKey[];
}

interface ExtractedChartBundle {
  readonly graph: DestinyGraph;
  readonly birthYear: number;
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b4: B4StrengthPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
  readonly b7: B7ShenshaPayload;
}

function clamp100(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function extractBundle(graph: DestinyGraph): ExtractedChartBundle {
  const byId = new Map(graph.nodes.map((n) => [n.nodeId, n.payload]));
  const b1 = byId.get('bazi:b1:natal_chart') as unknown as B1NatalChartPayload | undefined;
  const b2 = byId.get('bazi:b2:shishen_siling') as unknown as B2ShishenSilingPayload | undefined;
  const b3 = byId.get('bazi:b3:relations_zuogong') as unknown as
    B3RelationsZuogongPayload | undefined;
  const b4 = byId.get('bazi:b4:strength_ledger') as unknown as B4StrengthPayload | undefined;
  const b5 = byId.get('bazi:b5:ziping_pattern') as unknown as B5PatternPayload | undefined;
  const b6 = byId.get('bazi:b6:qiongtong_arbiter') as unknown as B6UsefulGodPayload | undefined;
  const b7 = byId.get('bazi:b7:shensha') as unknown as B7ShenshaPayload | undefined;

  if (!b1 || !b2 || !b3 || !b4 || !b5 || !b6 || !b7) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Both DestinyGraphs must include executed Bazi B1..B7 nodes for Synastry.',
    );
  }
  return {
    graph,
    birthYear: graph.timeContext.effectiveSolarDate.year,
    b1,
    b2,
    b3: effectiveRelations(graph, b3),
    b4,
    b5,
    b6,
    b7,
  };
}

function scoreUsefulGodComplementarity(a: ExtractedChartBundle, b: ExtractedChartBundle): number {
  const shareOf = (bundle: ExtractedChartBundle, wx: Wuxing): number =>
    bundle.b4.effectiveWuxingScores[wx] / Math.max(1, bundle.b4.totalCapacityScore);

  // How strongly A's abundant elements nourish B's B6 useful weights, and vice versa
  let aSuppliesB = 0;
  let bSuppliesA = 0;
  for (const wx of WUXING_ORDER) {
    aSuppliesB += shareOf(a, wx) * b.b6.finalElementWeights[wx];
    bSuppliesA += shareOf(b, wx) * a.b6.finalElementWeights[wx];
  }
  const mutualHitBonus =
    (shareOf(a, b.b6.primaryUsefulElement) >= 0.22 ? 10 : 0) +
    (shareOf(b, a.b6.primaryUsefulElement) >= 0.22 ? 10 : 0);

  return clamp100(58 + (aSuppliesB + bSuppliesA) * 55 + mutualHitBonus);
}

function scoreDayPillarResonance(
  a: ExtractedChartBundle,
  b: ExtractedChartBundle,
): { readonly score: number; readonly signals: readonly string[] } {
  const dayA = a.b1.pillars.day.indices;
  const dayB = b.b1.pillars.day.indices;
  const signals: string[] = [];
  let score = 62;

  const stemWuhe = detectStemWuhe(dayA.stemIndex, dayB.stemIndex);
  const branchLiuhe = detectBranchLiuhe(dayA.branchIndex, dayB.branchIndex);
  const branchBanhe = detectBranchBanheOrGonghe(dayA.branchIndex, dayB.branchIndex);

  if (stemWuhe && branchLiuhe) {
    score += 28;
    signals.push('day_pillar_tiandi_dehe');
  } else {
    if (stemWuhe) {
      score += 14;
      signals.push('day_stem_wuhe');
    }
    if (branchLiuhe) {
      score += 15;
      signals.push('day_branch_liuhe');
    } else if (branchBanhe) {
      score += 10;
      signals.push(`day_branch_${branchBanhe.subKind}`);
    }
  }

  if (detectPillarFanyin(dayA, dayB) !== null) {
    score -= 26;
    signals.push('day_pillar_fanyin_clash');
  } else if (isBranchLiuchong(dayA.branchIndex, dayB.branchIndex)) {
    score -= 18;
    signals.push('day_branch_liuchong');
  }
  if (isBranchLiuhai(dayA.branchIndex, dayB.branchIndex)) {
    score -= 9;
    signals.push('day_branch_liuhai');
  }
  if (detectBranchPairXing(dayA.branchIndex, dayB.branchIndex) !== null) {
    score -= 8;
    signals.push('day_branch_sanxing');
  }

  return { score: clamp100(score), signals };
}

function scoreNayinAndShensha(
  a: ExtractedChartBundle,
  b: ExtractedChartBundle,
): { readonly score: number; readonly signals: readonly string[] } {
  const signals: string[] = [];
  let score = 60;

  const yearNayinRel = getWuxingInteraction(
    a.b1.pillars.year.nayinWuxing,
    b.b1.pillars.year.nayinWuxing,
  );
  const dayNayinRel = getWuxingInteraction(
    a.b1.pillars.day.nayinWuxing,
    b.b1.pillars.day.nayinWuxing,
  );

  for (const [label, rel] of [
    ['year_nayin', yearNayinRel],
    ['day_nayin', dayNayinRel],
  ] as const) {
    if (rel === 'generates' || rel === 'generated_by' || rel === 'same') {
      score += 7;
      signals.push(`${label}_harmonious`);
    } else {
      score -= 5;
      signals.push(`${label}_controlling`);
    }
  }

  const guirenTable = TIANYI_GUIREN_TABLES.jia_wu_geng_niu_yang;
  const aGuiren = new Set(guirenTable[a.b2.dayMasterStemIndex] ?? []);
  const bGuiren = new Set(guirenTable[b.b2.dayMasterStemIndex] ?? []);
  if (
    aGuiren.has(b.b1.pillars.day.indices.branchIndex) ||
    aGuiren.has(b.b1.pillars.year.indices.branchIndex)
  ) {
    score += 8;
    signals.push('b_carries_a_tianyi_guiren');
  }
  if (
    bGuiren.has(a.b1.pillars.day.indices.branchIndex) ||
    bGuiren.has(a.b1.pillars.year.indices.branchIndex)
  ) {
    score += 8;
    signals.push('a_carries_b_tianyi_guiren');
  }

  return { score: clamp100(score), signals };
}

function buildFuture50YearCurve(
  a: ExtractedChartBundle,
  b: ExtractedChartBundle,
  baseGregorianYear: number,
): readonly FutureSynastryYearPoint[] {
  const ctxA = compileNatalDynamicContext({
    b1: a.b1,
    b2: a.b2,
    b3: a.b3,
    b5: a.b5,
    b6: a.b6,
    birthGregorianYear: a.birthYear,
  });
  const ctxB = compileNatalDynamicContext({
    b1: b.b1,
    b2: b.b2,
    b3: b.b3,
    b5: b.b5,
    b6: b.b6,
    birthGregorianYear: b.birthYear,
  });

  const points: FutureSynastryYearPoint[] = [];
  for (let offset = 0; offset < 50; offset += 1) {
    const year = baseGregorianYear + offset;
    const ageA = Math.max(0, year - a.birthYear);
    const ageB = Math.max(0, year - b.birthYear);
    const evA = evaluateAnnualDynamicLuck(ctxA, ageA, { includeEventsAndWindows: false });
    const evB = evaluateAnnualDynamicLuck(ctxB, ageB, { includeEventsAndWindows: false });
    const scoreA = applyAnnualOverlay(a.graph, evA).compositeScore;
    const scoreB = applyAnnualOverlay(b.graph, evB).compositeScore;
    const syncIndex = Number(Math.max(0, 100 - Math.abs(scoreA - scoreB) * 1.4).toFixed(2));
    const jointComposite = Number(((scoreA + scoreB) / 2).toFixed(2));

    const regime: FutureSynastryYearPoint['regime'] =
      scoreA >= 63 && scoreB >= 63
        ? 'joint_golden_peak'
        : scoreA <= 45 && scoreB <= 45
          ? 'joint_headwind_risk'
          : (scoreA >= 64 && scoreB <= 48) || (scoreB >= 64 && scoreA <= 48)
            ? 'complementary_hedge'
            : 'steady_co_march';

    points.push({
      yearOffset: offset,
      gregorianYear: year,
      ageA,
      ageB,
      scoreA,
      scoreB,
      syncIndex,
      jointComposite,
      regime,
    });
  }
  return points;
}

function scoreStructureSynergy(a: ExtractedChartBundle, b: ExtractedChartBundle): number {
  const okStatuses = new Set(['FORMED', 'RESCUED']);
  const patA = okStatuses.has(a.b5.status) ? 8 : 0;
  const patB = okStatuses.has(b.b5.status) ? 8 : 0;
  const zgBonus = Math.min(14, (a.b3.zuogongPaths.length + b.b3.zuogongPaths.length) * 3);
  return clamp100(60 + patA + patB + zgBonus);
}

export function projectBaziSynastry(
  graphA: DestinyGraph,
  graphB: DestinyGraph,
  options?: {
    readonly mode?: SynastryModelMode;
    readonly startGregorianYear?: number;
  },
): BaziSynastryReport {
  const mode: SynastryModelMode = options?.mode ?? 'romance';
  const a = extractBundle(graphA);
  const b = extractBundle(graphB);
  const startYear = options?.startGregorianYear ?? Math.max(a.birthYear, b.birthYear) + 22;

  const usefulComp = scoreUsefulGodComplementarity(a, b);
  const dayRes = scoreEffectiveDayResonance(a, b);
  const nayinSs = scoreNayinAndShensha(a, b);
  const curve = buildFuture50YearCurve(a, b, startYear);

  const goldenCount = curve.filter((p) => p.regime === 'joint_golden_peak').length;
  const hedgeCount = curve.filter((p) => p.regime === 'complementary_hedge').length;
  const riskCount = curve.filter((p) => p.regime === 'joint_headwind_risk').length;
  const avgSync = Number(
    (curve.reduce((acc, p) => acc + p.syncIndex, 0) / curve.length).toFixed(2),
  );

  const futureRaw =
    mode === 'romance'
      ? avgSync * 0.55 + goldenCount * 0.9 - riskCount * 0.8 + 18
      : avgSync * 0.35 + (goldenCount + hedgeCount) * 1.0 - riskCount * 0.9 + 26;
  const futureScore = clamp100(futureRaw);
  const structureScore = clamp100(
    scoreStructureSynergy(a, b) +
      (overlayRelationShift(graphA) + overlayRelationShift(graphB)) / 2 +
      (overlayThemeShift(graphA, 'career_authority') +
        overlayThemeShift(graphB, 'career_authority')) /
        2,
  );

  const weights =
    mode === 'romance'
      ? { u: 0.28, d: 0.3, s: 0.2, n: 0.08, f: 0.14 }
      : { u: 0.34, d: 0.14, s: 0.24, n: 0.06, f: 0.22 };

  const totalScore = clamp100(
    usefulComp * weights.u +
      dayRes.score * weights.d +
      structureScore * weights.s +
      nayinSs.score * weights.n +
      futureScore * weights.f,
  );

  const clauseKeys: ClauseKey[] = [
    `bazi:synastry.mode_${mode}`,
    ...(usefulComp >= 70 ? ['bazi:synastry.useful_god_complementary' as const] : []),
    ...(dayRes.signals.includes('day_pillar_tiandi_dehe')
      ? ['bazi:synastry.tiandi_dehe' as const]
      : []),
  ];

  return {
    mode,
    totalScore,
    confidence: 'heuristic',
    anchoredToB6Pair: [a.b6.primaryUsefulElement, b.b6.primaryUsefulElement],
    breakdown: {
      usefulGodComplementarity: usefulComp,
      dayPillarResonance: dayRes.score,
      structureAndTemperament: structureScore,
      nayinAndShensha: nayinSs.score,
      futureLuckTrajectory: futureScore,
    },
    dayPillarSignals: dayRes.signals,
    nayinShenshaSignals: nayinSs.signals,
    future50YearCurve: curve,
    summaryStats: {
      goldenPeakYearsCount: goldenCount,
      complementaryHedgeYearsCount: hedgeCount,
      headwindRiskYearsCount: riskCount,
      averageSyncIndex: avgSync,
    },
    clauseKeys,
  };
}
export * from './multi-system.js';

function scoreEffectiveDayResonance(a: ExtractedChartBundle, b: ExtractedChartBundle) {
  const base = scoreDayPillarResonance(a, b);
  return {
    ...base,
    score: clamp100(
      base.score +
        (overlayRelationShift(a.graph) +
          overlayRelationShift(b.graph) +
          overlayThemeShift(a.graph, 'relationship_union') +
          overlayThemeShift(b.graph, 'relationship_union')) /
          2,
    ),
  };
}

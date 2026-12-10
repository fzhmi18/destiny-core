import type { PillarIndices } from '../../../kernel/index.js';
import {
  getBranchCanggan,
  getStemMeta,
  isBranchLiuchong,
  WUXING_ORDER,
  wuxingControls,
  wuxingGenerates,
  type ShishenCode,
  type Wuxing,
} from '../../../primitives/index.js';
import type { CangganTableSchool } from '../../../types/index.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationsZuogongPayload,
  B5PatternPayload,
  B6UsefulGodPayload,
  BaziPillarSlot,
  PatternLifecycleStatus,
} from '../types.js';
import {
  buildSpecializedWindows,
  collectLayer1SuiyunEvents,
  collectLayer2NatalTriggerEvents,
  scorePillarByB6,
} from './dynamic-events.js';
import type {
  AnnualDynamicEvaluation,
  DynamicEventEdge,
  FourDimensionLuckScores,
  MonthlyLuckPoint,
} from './dynamic-types.js';
import {
  deriveLiunianPillar,
  deriveTwelveLiuyuePillars,
  formatGanzhiCode,
  resolveActiveLuckAtAge,
} from './luck-pillar-math.js';

export interface CompiledNatalDynamicContext {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
  readonly birthGregorianYear: number;
  readonly dayunStemWeight: number;
  readonly transitionWindowYears: number;
  readonly natalBaseScore: number;
  readonly stemVal: readonly number[];
  readonly branchVal: readonly number[];
  readonly activePillars: readonly {
    readonly slot: BaziPillarSlot;
    readonly indices: PillarIndices;
  }[];
  readonly spouseStars: ReadonlySet<ShishenCode>;
  readonly wealthWx: Wuxing;
  readonly officerWx: Wuxing;
  readonly outputWx: Wuxing;
}

const PATTERN_BASE_SCORE: Readonly<Record<PatternLifecycleStatus, number>> = {
  FORMED: 60,
  RESCUED: 57,
  STRAINED: 52,
  BROKEN: 45,
};

function clamp100(v: number): number {
  return Number(Math.max(5, Math.min(98, v)).toFixed(2));
}

export function compileNatalDynamicContext(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
  readonly birthGregorianYear: number;
  readonly cangganSchool?: CangganTableSchool;
  readonly dayunStemWeight?: number;
  readonly transitionWindowYears?: number;
}): CompiledNatalDynamicContext {
  const { b1, b2, b3, b5, b6 } = params;
  const school = params.cangganSchool ?? 'yuanhai_standard';

  const stemVal = Array.from({ length: 10 }, (_, s) => b6.finalStemWeights[getStemMeta(s).code]);
  const branchVal = Array.from({ length: 12 }, (_, b) => {
    const weighted = getBranchCanggan(b, school).reduce(
      (acc, e) => acc + b6.finalElementWeights[getStemMeta(e.stemIndex).wuxing] * e.weight,
      0,
    );
    return Number(weighted.toFixed(4));
  });

  const slots: readonly BaziPillarSlot[] = ['year', 'month', 'day', 'hour'];
  const activePillars = slots.flatMap((slot) => {
    const p = b1.pillars[slot];
    return p ? [{ slot, indices: p.indices }] : [];
  });

  const natalBaseScore = Number(
    (PATTERN_BASE_SCORE[b5.status] + (b6.qiongtongMeritScore - 50) * 0.14).toFixed(2),
  );
  const dmWx = b2.dayMasterWuxing;
  const officerWx = WUXING_ORDER.find((w) => wuxingControls(w) === dmWx) as Wuxing;

  return {
    b1,
    b2,
    b3,
    b5,
    b6,
    birthGregorianYear: params.birthGregorianYear,
    dayunStemWeight: params.dayunStemWeight ?? 0.4,
    transitionWindowYears: params.transitionWindowYears ?? 1.5,
    natalBaseScore,
    stemVal,
    branchVal,
    activePillars,
    spouseStars: new Set<ShishenCode>(
      b1.gender === 'male' ? ['zhengcai', 'piancai'] : ['zhengguan', 'qisha'],
    ),
    wealthWx: wuxingControls(dmWx),
    officerWx,
    outputWx: wuxingGenerates(dmWx),
  };
}

function buildTwelveMonthlyPoints(
  ctx: CompiledNatalDynamicContext,
  liunian: PillarIndices,
  luckPillar: PillarIndices,
  compositeScore: number,
): readonly MonthlyLuckPoint[] {
  return deriveTwelveLiuyuePillars(liunian.stemIndex).map((mp, idx) => {
    const mUnit = scorePillarByB6(ctx, mp, 0.38);
    const clashLn = isBranchLiuchong(mp.branchIndex, liunian.branchIndex) ? -3.2 : 0;
    const clashDy = isBranchLiuchong(mp.branchIndex, luckPillar.branchIndex) ? -2.4 : 0;
    const triggerDelta = Number((mUnit * 7.5 + clashLn + clashDy).toFixed(2));
    return {
      solarMonthOrder: idx + 1,
      monthBranchIndex: mp.branchIndex,
      pillar: mp,
      ganzhiCode: formatGanzhiCode(mp),
      score: clamp100(compositeScore + triggerDelta),
      triggerDelta,
    };
  });
}

function computeFourDomainScores(
  ctx: CompiledNatalDynamicContext,
  liunian: PillarIndices,
  compositeScore: number,
  volatility: number,
  allEvents: readonly DynamicEventEdge[],
): FourDimensionLuckScores {
  const lnStemWx = getStemMeta(liunian.stemIndex).wuxing;
  const stemB6 = ctx.b6.finalElementWeights[lnStemWx];
  const dayBearish = allEvents.some((e) => e.targetSlot === 'day' && e.polarity === 'bearish');
  return {
    career: clamp100(compositeScore + (lnStemWx === ctx.officerWx ? stemB6 * 8 : 0)),
    wealth: clamp100(compositeScore + (lnStemWx === ctx.wealthWx ? stemB6 * 9 : 0)),
    relationship: clamp100(compositeScore - (dayBearish ? 9 : 0)),
    vitality: clamp100(compositeScore - volatility * 0.15),
  };
}

function computeFineTriggerDelta(
  ctx: CompiledNatalDynamicContext,
  targetDayGz: number | undefined,
  targetHourGz: number | undefined,
): number | undefined {
  if (targetDayGz === undefined && targetHourGz === undefined) {
    return undefined;
  }
  const dayScore =
    targetDayGz !== undefined
      ? scorePillarByB6(ctx, deriveLiunianPillar(1984 + targetDayGz), 0.45) * 4.0
      : 0;
  const hourScore =
    targetHourGz !== undefined
      ? scorePillarByB6(ctx, deriveLiunianPillar(1984 + targetHourGz), 0.45) * 2.5
      : 0;
  return Number((dayScore + hourScore).toFixed(2));
}

export function evaluateAnnualDynamicLuck(
  ctx: CompiledNatalDynamicContext,
  age: number,
  options?: {
    readonly includeEventsAndWindows?: boolean;
    readonly targetDayGanzhiIndex?: number;
    readonly targetHourGanzhiIndex?: number;
  },
): AnnualDynamicEvaluation {
  const fullTrace = options?.includeEventsAndWindows ?? true;
  const gregorianYear = ctx.birthGregorianYear + age;
  const liunian = deriveLiunianPillar(gregorianYear);
  const luck = resolveActiveLuckAtAge(ctx.b1, age, ctx.transitionWindowYears);

  const primaryRaw = scorePillarByB6(ctx, luck.primaryPillar, ctx.dayunStemWeight);
  const blendedLuckUnit =
    luck.secondaryPillar && luck.secondaryBlendWeight > 0
      ? primaryRaw * (1 - luck.secondaryBlendWeight) +
        scorePillarByB6(ctx, luck.secondaryPillar, ctx.dayunStemWeight) * luck.secondaryBlendWeight
      : primaryRaw;

  const l1 = collectLayer1SuiyunEvents(ctx, age, luck.primaryPillar, liunian);
  const l2 = collectLayer2NatalTriggerEvents(ctx, age, luck.primaryPillar, liunian);
  const allEvents = [...l1.events, ...l2.events];

  const dayunDelta = Number((blendedLuckUnit * 13.5 * l1.dayunAttenuation).toFixed(2));
  const eventSum = allEvents.reduce((acc, e) => acc + e.deltaScore, 0);
  const liunianDelta = Number(
    (scorePillarByB6(ctx, liunian, 0.45) * 11.0 + eventSum * 0.65).toFixed(2),
  );
  const compositeScore = clamp100(ctx.natalBaseScore + dayunDelta + liunianDelta);

  const monthlyPoints = buildTwelveMonthlyPoints(ctx, liunian, luck.primaryPillar, compositeScore);
  const mScores = monthlyPoints.map((m) => m.score);
  const mSpread = Math.max(...mScores) - Math.min(...mScores);
  const handoverVol = luck.stage === 'dayun_handover' ? 6.5 : 0;
  const volatility = Number(
    Math.min(100, mSpread * 1.15 + l1.extraVol + l2.extraVol + handoverVol).toFixed(2),
  );

  const fineTriggerDelta = computeFineTriggerDelta(
    ctx,
    options?.targetDayGanzhiIndex,
    options?.targetHourGanzhiIndex,
  );

  return {
    age,
    gregorianYear,
    liunian,
    liunianCode: formatGanzhiCode(liunian),
    activeStage: luck.stage,
    activeLuckPillar: luck.primaryPillar,
    activeLuckCode: formatGanzhiCode(luck.primaryPillar),
    handoverTransitionRatio: luck.secondaryBlendWeight,
    anchoredToB6Primary: ctx.b6.primaryUsefulElement,
    natalBaseScore: ctx.natalBaseScore,
    dayunDelta,
    liunianDelta,
    compositeScore,
    volatility,
    domainScores: computeFourDomainScores(ctx, liunian, compositeScore, volatility, allEvents),
    monthlyPoints,
    ...(fineTriggerDelta !== undefined ? { fineTriggerDelta } : {}),
    events: fullTrace ? allEvents : [],
    specializedWindows: fullTrace
      ? buildSpecializedWindows(ctx, compositeScore, liunian, allEvents, monthlyPoints)
      : [],
  };
}

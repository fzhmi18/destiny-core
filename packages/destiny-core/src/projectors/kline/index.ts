import { DestinyValidationError } from '../../types/errors.js';
import { applyAnnualOverlay, effectiveRelations } from './overlay.js';
import type { DagExecutionMode, DestinyGraph, InvariantViolation } from '../../graph/types.js';
import type { Wuxing } from '../../primitives/index.js';
import {
  compileNatalDynamicContext,
  evaluateAnnualDynamicLuck,
  type B1NatalChartPayload,
  type B2ShishenSilingPayload,
  type B3RelationsZuogongPayload,
  type B5PatternPayload,
  type B6UsefulGodPayload,
  type FourDimensionLuckScores,
  type MonthlyLuckPoint,
  type SpecializedEventWindow,
} from '../../systems/bazi/index.js';
import type { CangganTableSchool, ClauseKey, ThemeDomain } from '../../types/index.js';

export interface KlineProvenance {
  readonly dominantTheme: ThemeDomain;
  readonly traceNodeIds: readonly string[];
  readonly traceEdgeIds: readonly string[];
  /** Annual events are projection-local IDs, never DestinyGraph edge references. */
  readonly dynamicEventIds: readonly string[];
  readonly bullishEventIds: readonly string[];
  readonly bearishEventIds: readonly string[];
  readonly bullishEdgeIds: readonly string[];
  readonly bearishEdgeIds: readonly string[];
  readonly clauseKeys: readonly ClauseKey[];
  readonly specializedWindows?: readonly SpecializedEventWindow[];
}

export interface KlineCandleBar {
  readonly age: number;
  readonly gregorianYear: number;
  readonly ganzhiYearCode: string;
  readonly activeLuckCode?: string;
  readonly activeStage?: 'tongxian_xiaoyun' | 'dayun' | 'dayun_handover';
  readonly open: number;
  readonly high: number;
  readonly low: number;
  readonly close: number;
  readonly volatility: number;
  readonly domainScores?: FourDimensionLuckScores;
  readonly monthlyTrajectory?: readonly MonthlyLuckPoint[];
  readonly confidence: 'heuristic';
  readonly hasCrossSystemConflict: boolean;
  readonly provenance?: KlineProvenance;
}

export interface DayunKlineBar {
  readonly dayunIndex: number;
  readonly ganzhiCode: string;
  readonly startAge: number;
  readonly endAge: number;
  readonly open: number;
  readonly high: number;
  readonly low: number;
  readonly close: number;
  readonly averageScore: number;
}

export interface BaziKlineSeries {
  readonly mode: DagExecutionMode;
  readonly anchoredToB6Primary: Wuxing;
  readonly birthGregorianYear: number;
  readonly startAge: number;
  readonly endAge: number;
  readonly annualBars: readonly KlineCandleBar[];
  readonly dayunBars: readonly DayunKlineBar[];
}

export interface ProjectBaziKlineOptions {
  readonly mode?: DagExecutionMode;
  readonly startAge?: number;
  readonly endAge?: number;
  readonly cangganSchool?: CangganTableSchool;
  readonly dayunStemWeight?: number;
  readonly transitionWindowYears?: number;
}

function extractBaziPayloadsFromGraph(graph: DestinyGraph): {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
} {
  const byId = new Map(graph.nodes.map((n) => [n.nodeId, n.payload]));
  const b1 = byId.get('bazi:b1:natal_chart') as unknown as B1NatalChartPayload | undefined;
  const b2 = byId.get('bazi:b2:shishen_siling') as unknown as B2ShishenSilingPayload | undefined;
  const b3 = byId.get('bazi:b3:relations_zuogong') as unknown as
    B3RelationsZuogongPayload | undefined;
  const b5 = byId.get('bazi:b5:ziping_pattern') as unknown as B5PatternPayload | undefined;
  const b6 = byId.get('bazi:b6:qiongtong_arbiter') as unknown as B6UsefulGodPayload | undefined;

  if (!b1 || !b2 || !b3 || !b5 || !b6) {
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'DestinyGraph does not contain executed Bazi B1..B6 nodes for Kline projection.',
    );
  }
  return { b1, b2, b3: effectiveRelations(graph, b3), b5, b6 };
}

function selectDominantTheme(scores: FourDimensionLuckScores): ThemeDomain {
  const pairs: readonly [ThemeDomain, number][] = [
    ['career_authority', scores.career],
    ['wealth_resource', scores.wealth],
    ['relationship_union', scores.relationship],
    ['vitality_self', scores.vitality],
  ];
  let best: ThemeDomain = 'vitality_self';
  let bestVal = -Infinity;
  for (const [theme, val] of pairs) {
    if (val > bestVal) {
      bestVal = val;
      best = theme;
    }
  }
  return best;
}

function aggregateDayunBars(
  b1: B1NatalChartPayload,
  annualBars: readonly KlineCandleBar[],
): readonly DayunKlineBar[] {
  const result: DayunKlineBar[] = [];
  for (const step of b1.dayun.steps) {
    const slice = annualBars.filter(
      (bar) => bar.age >= Math.floor(step.startAgeYears) && bar.age < Math.ceil(step.endAgeYears),
    );
    if (slice.length === 0) {
      continue;
    }
    const first = slice[0] as KlineCandleBar;
    const last = slice[slice.length - 1] as KlineCandleBar;
    const high = Math.max(...slice.map((s) => s.high));
    const low = Math.min(...slice.map((s) => s.low));
    const avg = slice.reduce((acc, s) => acc + (s.open + s.close) / 2, 0) / slice.length;
    result.push({
      dayunIndex: step.index,
      ganzhiCode: `${step.stemCode}_${step.branchCode}`,
      startAge: step.startAgeYears,
      endAge: step.endAgeYears,
      open: first.open,
      high,
      low,
      close: last.close,
      averageScore: Number(avg.toFixed(2)),
    });
  }
  return result;
}

function buildFullKlineProvenance(
  ev: ReturnType<typeof evaluateAnnualDynamicLuck>,
  natalEdgeIds: readonly string[],
  qiongtongGridKey: string,
): KlineProvenance {
  return {
    dominantTheme: selectDominantTheme(ev.domainScores),
    traceNodeIds: ['bazi:b1:natal_chart', 'bazi:b5:ziping_pattern', 'bazi:b6:qiongtong_arbiter'],
    traceEdgeIds: natalEdgeIds,
    dynamicEventIds: ev.events.map((e) => `bazi:${e.eventId}`),
    bullishEdgeIds: [],
    bearishEdgeIds: [],
    bullishEventIds: ev.events
      .filter((e) => e.polarity === 'bullish')
      .map((e) => `bazi:${e.eventId}`),
    bearishEventIds: ev.events
      .filter((e) => e.polarity === 'bearish')
      .map((e) => `bazi:${e.eventId}`),
    clauseKeys: [`bazi:qiongtong.${qiongtongGridKey}`, ...ev.events.map((e) => e.clauseKey)],
    specializedWindows: ev.specializedWindows,
  };
}

function buildCandleFromAnnualEval(
  ev: ReturnType<typeof evaluateAnnualDynamicLuck>,
  prevClose: number | null,
  mode: DagExecutionMode,
  natalEdgeIds: readonly string[],
  qiongtongGridKey: string,
): KlineCandleBar {
  const mPts = ev.monthlyPoints;
  const firstPt = mPts[0];
  const lastPt = mPts[mPts.length - 1];
  const mFirst = firstPt ? firstPt.score : ev.compositeScore;
  const close = lastPt ? lastPt.score : ev.compositeScore;
  const open = prevClose !== null ? Number((prevClose * 0.35 + mFirst * 0.65).toFixed(2)) : mFirst;
  const allPrices = [open, close, ...mPts.map((p) => p.score)];
  const high = Math.max(...allPrices);
  const low = Math.min(...allPrices);

  return {
    age: ev.age,
    gregorianYear: ev.gregorianYear,
    ganzhiYearCode: ev.liunianCode,
    activeLuckCode: ev.activeLuckCode,
    activeStage: ev.activeStage,
    open,
    high,
    low,
    close,
    volatility: ev.volatility,
    domainScores: ev.domainScores,
    monthlyTrajectory: mPts,
    confidence: 'heuristic',
    hasCrossSystemConflict: false,
    ...(mode === 'full'
      ? { provenance: buildFullKlineProvenance(ev, natalEdgeIds, qiongtongGridKey) }
      : {}),
  };
}

function normalizeKlineOptions(
  graphMode: DagExecutionMode,
  options: ProjectBaziKlineOptions | undefined,
): {
  readonly mode: DagExecutionMode;
  readonly startAge: number;
  readonly endAge: number;
  readonly dynOpts: {
    readonly cangganSchool?: CangganTableSchool;
    readonly dayunStemWeight?: number;
    readonly transitionWindowYears?: number;
  };
} {
  const opts = options ?? {};
  const mode = opts.mode ?? graphMode;
  const startAge = opts.startAge ?? 0;
  const endAge = opts.endAge ?? 100;
  if (startAge < 0 || endAge < startAge || endAge > 130) {
    throw new DestinyValidationError(
      'ERR_OUT_OF_RANGE',
      `Invalid Kline age range [${startAge}, ${endAge}].`,
    );
  }
  return {
    mode,
    startAge,
    endAge,
    dynOpts: {
      ...(opts.cangganSchool !== undefined ? { cangganSchool: opts.cangganSchool } : {}),
      ...(opts.dayunStemWeight !== undefined ? { dayunStemWeight: opts.dayunStemWeight } : {}),
      ...(opts.transitionWindowYears !== undefined
        ? { transitionWindowYears: opts.transitionWindowYears }
        : {}),
    },
  };
}

export function projectBaziKline(
  graph: DestinyGraph,
  options?: ProjectBaziKlineOptions,
): BaziKlineSeries {
  const { mode, startAge, endAge, dynOpts } = normalizeKlineOptions(graph.mode, options);
  const { b1, b2, b3, b5, b6 } = extractBaziPayloadsFromGraph(graph);
  const birthYear = graph.timeContext.effectiveSolarDate.year;
  const natalEdgeIds = mode === 'full' ? b3.relations.map((r) => r.edgeId) : [];

  const dynCtx = compileNatalDynamicContext({
    b1,
    b2,
    b3,
    b5,
    b6,
    birthGregorianYear: birthYear,
    ...dynOpts,
  });

  const annualBars: KlineCandleBar[] = [];
  let prevClose: number | null = null;
  for (let age = startAge; age <= endAge; age += 1) {
    const ev = applyAnnualOverlay(
      graph,
      evaluateAnnualDynamicLuck(dynCtx, age, { includeEventsAndWindows: mode === 'full' }),
    );
    const bar = buildCandleFromAnnualEval(ev, prevClose, mode, natalEdgeIds, b6.qiongtongGridKey);
    prevClose = bar.close;
    annualBars.push(bar);
  }

  return {
    mode,
    anchoredToB6Primary: b6.primaryUsefulElement,
    birthGregorianYear: birthYear,
    startAge,
    endAge,
    annualBars,
    dayunBars: aggregateDayunBars(b1, annualBars),
  };
}

export function verifyKlineSeriesInvariants(
  series: BaziKlineSeries,
  expectedB6Primary?: Wuxing,
  graph?: DestinyGraph,
): readonly InvariantViolation[] {
  const violations: InvariantViolation[] = [];
  const references = graph
    ? {
        nodes: new Set(graph.nodes.map((node) => node.nodeId)),
        edges: new Set(graph.edges.map((edge) => edge.edgeId)),
      }
    : undefined;
  if (expectedB6Primary && series.anchoredToB6Primary !== expectedB6Primary) {
    violations.push({
      code: 'INV_KLINE_B6_MISMATCH',
      severity: 'error',
      message: `Kline series anchored element (${series.anchoredToB6Primary}) diverges from B6 (${expectedB6Primary}).`,
      offendingIds: [],
    });
  }
  for (const bar of series.annualBars) {
    if (references && bar.provenance) {
      violations.push(...verifyKlineTraceReferences(bar.provenance, references));
    }
    const minOC = Math.min(bar.open, bar.close);
    const maxOC = Math.max(bar.open, bar.close);
    const validBounds =
      bar.low >= 0 && bar.high <= 100 && bar.low <= minOC + 1e-6 && bar.high >= maxOC - 1e-6;
    if (!validBounds) {
      violations.push({
        code: 'INV_KLINE_OHLC_BOUNDS',
        severity: 'error',
        message: `Invalid OHLC bounds at age ${bar.age}: L=${bar.low}, O=${bar.open}, C=${bar.close}, H=${bar.high}.`,
        offendingIds: [`kline:age:${bar.age}`],
      });
    }
  }
  return violations;
}

function verifyKlineTraceReferences(
  provenance: KlineProvenance,
  references: { readonly nodes: ReadonlySet<string>; readonly edges: ReadonlySet<string> },
): readonly InvariantViolation[] {
  return [
    { kind: 'NODE', ids: provenance.traceNodeIds, available: references.nodes },
    {
      kind: 'EDGE',
      ids: [...provenance.traceEdgeIds, ...provenance.bullishEdgeIds, ...provenance.bearishEdgeIds],
      available: references.edges,
    },
  ].flatMap(({ kind, ids, available }) => {
    const missing = ids.filter((id) => !available.has(id));
    return missing.length
      ? [
          {
            code: `INV_KLINE_DANGLING_${kind}`,
            severity: 'error' as const,
            message: `Kline references missing graph ${kind.toLowerCase()} IDs.`,
            offendingIds: missing,
          },
        ]
      : [];
  });
}

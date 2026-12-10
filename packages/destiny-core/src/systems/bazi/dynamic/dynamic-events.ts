import type { PillarIndices } from '../../../kernel/index.js';
import {
  deriveShishen,
  detectBranchPairXing,
  detectBranchSanheTriad,
  detectPillarFanyin,
  detectStemWuhe,
  isBranchLiuchong,
  isPillarFuyin,
} from '../../../primitives/index.js';
import { ZIPING_PATTERN_REGISTRY } from '../registries/ziping-patterns.registry.js';
import type { CompiledNatalDynamicContext } from './dynamic-evaluator.js';
import type {
  DynamicEventEdge,
  MonthlyLuckPoint,
  SpecializedEventWindow,
} from './dynamic-types.js';

export function scorePillarByB6(
  ctx: CompiledNatalDynamicContext,
  p: PillarIndices,
  stemWeight: number,
): number {
  const sw = ctx.stemVal[p.stemIndex] ?? 0;
  const bw = ctx.branchVal[p.branchIndex] ?? 0;
  return sw * stemWeight + bw * (1 - stemWeight);
}

export function collectLayer1SuiyunEvents(
  ctx: CompiledNatalDynamicContext,
  age: number,
  dayun: PillarIndices,
  liunian: PillarIndices,
): {
  readonly events: DynamicEventEdge[];
  readonly dayunAttenuation: number;
  readonly extraVol: number;
} {
  const events: DynamicEventEdge[] = [];
  let dayunAttenuation = 1.0;
  let extraVol = 0;

  if (dayun.ganzhiIndex === liunian.ganzhiIndex) {
    const fav = scorePillarByB6(ctx, liunian, 0.45) >= 0;
    events.push({
      eventId: `dyn:${age}:suiyun_binglin`,
      eventType: 'SUIYUN_BINGLIN',
      layer: 'LIUNIAN_MONARCH',
      sourceTag: 'liunian_x_dayun',
      targetSlot: 'dayun',
      polarity: fav ? 'bullish' : 'bearish',
      deltaScore: fav ? 7.5 : -11.0,
      clauseKey: 'bazi:dynamic.suiyun_binglin',
    });
    extraVol += 10;
  } else if (detectPillarFanyin(dayun, liunian) !== null) {
    dayunAttenuation = 0.55;
    extraVol += 9;
    events.push({
      eventId: `dyn:${age}:suiyun_fanyin`,
      eventType: 'FANYIN',
      layer: 'LIUNIAN_MONARCH',
      sourceTag: 'liunian_x_dayun',
      targetSlot: 'dayun',
      polarity: 'bearish',
      deltaScore: -7.5,
      clauseKey: 'bazi:dynamic.suiyun_fanyin',
    });
  }

  const wuheWx = detectStemWuhe(dayun.stemIndex, liunian.stemIndex);
  if (wuheWx) {
    dayunAttenuation *= 0.72;
    const dayunStemScore = ctx.stemVal[dayun.stemIndex] ?? 0;
    if (ctx.b6.finalElementWeights[wuheWx] <= 0 && dayunStemScore > 0.4) {
      events.push({
        eventId: `dyn:${age}:dayun_useful_bound`,
        eventType: 'USEFUL_GOD_BOUND',
        layer: 'LIUNIAN_MONARCH',
        sourceTag: 'liunian_binds_dayun',
        targetSlot: 'dayun',
        polarity: 'bearish',
        deltaScore: -4.5,
        targetWuxing: wuheWx,
        clauseKey: 'bazi:dynamic.useful_god_bound',
      });
    }
  }
  return { events, dayunAttenuation, extraVol };
}

function collectNatalPillarEvents(
  ctx: CompiledNatalDynamicContext,
  age: number,
  liunian: PillarIndices,
): { readonly events: DynamicEventEdge[]; readonly extraVol: number } {
  const events: DynamicEventEdge[] = [];
  let extraVol = 0;

  for (const np of ctx.activePillars) {
    if (isPillarFuyin(liunian, np.indices)) {
      const fav = scorePillarByB6(ctx, liunian, 0.45) >= 0;
      extraVol += 5;
      events.push({
        eventId: `dyn:${age}:fuyin:${np.slot}`,
        eventType: 'FUYIN',
        layer: 'LIUNIAN_MONARCH',
        sourceTag: 'liunian',
        targetSlot: np.slot,
        polarity: fav ? 'volatile_neutral' : 'bearish',
        deltaScore: fav ? 1.5 : -5.5,
        clauseKey: 'bazi:dynamic.pillar_fuyin',
      });
    }
    if (detectPillarFanyin(liunian, np.indices) !== null) {
      extraVol += 8;
      const isCore = np.slot === 'month' || np.slot === 'day';
      events.push({
        eventId: `dyn:${age}:fanyin:${np.slot}`,
        eventType: 'FANYIN',
        layer: 'LIUNIAN_MONARCH',
        sourceTag: 'liunian',
        targetSlot: np.slot,
        polarity: 'bearish',
        deltaScore: isCore ? -8.5 : -5.0,
        clauseKey: 'bazi:dynamic.pillar_fanyin',
      });
    }
    const boundWx = detectStemWuhe(liunian.stemIndex, np.indices.stemIndex);
    const stemScore = ctx.stemVal[np.indices.stemIndex] ?? 0;
    if (boundWx && np.slot !== 'day' && stemScore >= 0.55) {
      events.push({
        eventId: `dyn:${age}:bound:${np.slot}`,
        eventType: 'USEFUL_GOD_BOUND',
        layer: 'LIUNIAN_MONARCH',
        sourceTag: 'liunian',
        targetSlot: np.slot,
        polarity: 'bearish',
        deltaScore: -4.0,
        clauseKey: 'bazi:dynamic.useful_god_bound',
      });
    }
  }
  return { events, extraVol };
}

function collectVaultEvents(
  ctx: CompiledNatalDynamicContext,
  age: number,
  dayun: PillarIndices,
  liunian: PillarIndices,
): { readonly events: DynamicEventEdge[]; readonly extraVol: number } {
  const events: DynamicEventEdge[] = [];
  let extraVol = 0;

  for (const v of ctx.b3.vaults) {
    const clashed =
      isBranchLiuchong(liunian.branchIndex, v.branchIndex) ||
      isBranchLiuchong(dayun.branchIndex, v.branchIndex);
    const punished = detectBranchPairXing(liunian.branchIndex, v.branchIndex) !== null;
    if (!clashed && !punished) {
      continue;
    }
    const closedOrTomb = v.status === 'CLOSED' || v.status === 'ENTERING_TOMB';
    if (closedOrTomb) {
      const fav = ctx.b6.finalElementWeights[v.storedWuxing] >= 0;
      extraVol += 6;
      events.push({
        eventId: `dyn:${age}:vault_open:${v.slot}`,
        eventType: 'VAULT_OPENED',
        layer: 'LIUNIAN_MONARCH',
        sourceTag: 'suiyun',
        targetSlot: v.slot,
        polarity: fav ? 'bullish' : 'bearish',
        deltaScore: fav ? 6.5 : -4.5,
        targetWuxing: v.storedWuxing,
        clauseKey: 'bazi:dynamic.vault_opened',
      });
    } else if (clashed) {
      extraVol += 7;
      events.push({
        eventId: `dyn:${age}:vault_damaged:${v.slot}`,
        eventType: 'VAULT_DAMAGED',
        layer: 'LIUNIAN_MONARCH',
        sourceTag: 'suiyun',
        targetSlot: v.slot,
        polarity: 'bearish',
        deltaScore: -6.0,
        targetWuxing: v.storedWuxing,
        clauseKey: 'bazi:dynamic.vault_damaged',
      });
    }
  }
  return { events, extraVol };
}

function findCompletedSanheEvent(
  ctx: CompiledNatalDynamicContext,
  age: number,
  liunianBranch: number,
): DynamicEventEdge | null {
  for (let i = 0; i < ctx.activePillars.length; i += 1) {
    const pA = ctx.activePillars[i];
    if (!pA) continue;
    for (let j = i + 1; j < ctx.activePillars.length; j += 1) {
      const pB = ctx.activePillars[j];
      if (!pB) continue;
      const triadWx = detectBranchSanheTriad(
        pA.indices.branchIndex,
        pB.indices.branchIndex,
        liunianBranch,
      );
      if (triadWx) {
        const fav = ctx.b6.finalElementWeights[triadWx] >= 0;
        return {
          eventId: `dyn:${age}:sanhe:${triadWx}`,
          eventType: 'SANHE_COMPLETED',
          layer: 'LIUNIAN_MONARCH',
          sourceTag: 'liunian',
          polarity: fav ? 'bullish' : 'bearish',
          deltaScore: fav ? 6.0 : -6.0,
          targetWuxing: triadWx,
          clauseKey: 'bazi:dynamic.sanhe_completed',
        };
      }
    }
  }
  return null;
}

function findPatternTransitionEvent(
  ctx: CompiledNatalDynamicContext,
  age: number,
  dayun: PillarIndices,
  liunian: PillarIndices,
): DynamicEventEdge | null {
  const spec = ZIPING_PATTERN_REGISTRY[ctx.b5.patternCode];
  const lnGod = deriveShishen(ctx.b2.dayMasterStemIndex, liunian.stemIndex);
  const dyGod = deriveShishen(ctx.b2.dayMasterStemIndex, dayun.stemIndex);
  const needsRescue = ctx.b5.status === 'BROKEN' || ctx.b5.status === 'STRAINED';
  const bringsRemedy = spec.rescueShishen.includes(lnGod) || spec.ministerShishen.includes(lnGod);

  if (needsRescue && bringsRemedy) {
    return {
      eventId: `dyn:${age}:pattern_rescued`,
      eventType: 'PATTERN_RESCUED',
      layer: 'LIUNIAN_MONARCH',
      sourceTag: 'liunian',
      polarity: 'bullish',
      deltaScore: 6.5,
      clauseKey: 'bazi:dynamic.pattern_rescued',
    };
  }
  if (
    ctx.b5.status === 'FORMED' &&
    spec.breakingShishen.includes(lnGod) &&
    !spec.rescueShishen.includes(dyGod)
  ) {
    return {
      eventId: `dyn:${age}:pattern_broken`,
      eventType: 'PATTERN_BROKEN',
      layer: 'LIUNIAN_MONARCH',
      sourceTag: 'liunian',
      polarity: 'bearish',
      deltaScore: -7.0,
      clauseKey: 'bazi:dynamic.pattern_broken',
    };
  }
  return null;
}

export function collectLayer2NatalTriggerEvents(
  ctx: CompiledNatalDynamicContext,
  age: number,
  dayun: PillarIndices,
  liunian: PillarIndices,
): { readonly events: DynamicEventEdge[]; readonly extraVol: number } {
  const pEv = collectNatalPillarEvents(ctx, age, liunian);
  const vEv = collectVaultEvents(ctx, age, dayun, liunian);
  const events: DynamicEventEdge[] = [...pEv.events, ...vEv.events];
  const sanheEvt = findCompletedSanheEvent(ctx, age, liunian.branchIndex);
  if (sanheEvt) events.push(sanheEvt);
  const patEvt = findPatternTransitionEvent(ctx, age, dayun, liunian);
  if (patEvt) events.push(patEvt);
  return { events, extraVol: pEv.extraVol + vEv.extraVol };
}

function checkPortalClash(ctx: CompiledNatalDynamicContext, branchIndex: number): boolean {
  if (isBranchLiuchong(branchIndex, ctx.b1.pillars.year.indices.branchIndex)) {
    return true;
  }
  const hourPillar = ctx.b1.pillars.hour;
  return hourPillar !== null && isBranchLiuchong(branchIndex, hourPillar.indices.branchIndex);
}

function appendCareerAndWealthWindows(
  ctx: CompiledNatalDynamicContext,
  compositeScore: number,
  lnGod: string,
  events: readonly DynamicEventEdge[],
  topMonths: readonly number[],
  lowMonths: readonly number[],
  windows: SpecializedEventWindow[],
): void {
  const rescueEvt = events.find((e) => e.eventType === 'PATTERN_RESCUED');
  const careerGod = new Set(['zhengguan', 'qisha', 'zhengyin']).has(lnGod);
  if (rescueEvt || (compositeScore >= 68 && careerGod)) {
    windows.push({
      domain: 'career_breakthrough',
      direction: 'favorable_window',
      intensity: Number(Math.min(1, compositeScore / 90).toFixed(2)),
      peakMonthBranches: topMonths,
      triggerEventIds: rescueEvt ? [rescueEvt.eventId] : [],
      clauseKey: 'bazi:dynamic.window.career_breakthrough',
    });
  }

  const vaultEvt = events.find((e) => e.targetWuxing === ctx.wealthWx);
  if (vaultEvt || new Set(['zhengcai', 'piancai', 'jiecai']).has(lnGod)) {
    const bullish = vaultEvt ? vaultEvt.polarity === 'bullish' : compositeScore >= 56;
    windows.push({
      domain: 'wealth_windfall_or_loss',
      direction: bullish ? 'favorable_window' : 'risk_alert',
      intensity: bullish ? 0.78 : 0.72,
      peakMonthBranches: bullish ? topMonths : lowMonths,
      triggerEventIds: vaultEvt ? [vaultEvt.eventId] : [],
      clauseKey: 'bazi:dynamic.window.wealth_pulse',
    });
  }
}

export function buildSpecializedWindows(
  ctx: CompiledNatalDynamicContext,
  compositeScore: number,
  liunian: PillarIndices,
  events: readonly DynamicEventEdge[],
  monthlyPoints: readonly MonthlyLuckPoint[],
): readonly SpecializedEventWindow[] {
  const windows: SpecializedEventWindow[] = [];
  const lnGod = deriveShishen(ctx.b2.dayMasterStemIndex, liunian.stemIndex);
  const sortedMonths = [...monthlyPoints].sort((a, b) => b.score - a.score);
  const topMonths = sortedMonths.slice(0, 2).map((m) => m.monthBranchIndex);
  const lowMonths = sortedMonths.slice(-2).map((m) => m.monthBranchIndex);

  appendCareerAndWealthWindows(ctx, compositeScore, lnGod, events, topMonths, lowMonths, windows);

  const dayClashEvt = events.find((e) => e.eventType === 'FANYIN' && e.targetSlot === 'day');
  if (dayClashEvt || ctx.spouseStars.has(lnGod)) {
    windows.push({
      domain: 'marriage_union_or_crisis',
      direction: dayClashEvt ? 'risk_alert' : 'favorable_window',
      intensity: dayClashEvt ? 0.85 : 0.74,
      peakMonthBranches: dayClashEvt ? lowMonths : topMonths,
      triggerEventIds: dayClashEvt ? [dayClashEvt.eventId] : [],
      clauseKey: 'bazi:dynamic.window.marriage_signal',
    });
  }

  const severeBear = events.filter((e) => e.deltaScore <= -6.0);
  if (severeBear.length > 0 || compositeScore <= 38) {
    windows.push({
      domain: 'health_caution',
      direction: 'risk_alert',
      intensity: 0.8,
      peakMonthBranches: lowMonths,
      triggerEventIds: severeBear.map((e) => e.eventId),
      clauseKey: 'bazi:dynamic.window.health_caution',
    });
  }

  if (
    checkPortalClash(ctx, liunian.branchIndex) ||
    new Set(['zhengyin', 'pianyin', 'shangguan']).has(lnGod)
  ) {
    windows.push({
      domain: 'relocation_academic_shift',
      direction: 'major_transition',
      intensity: 0.7,
      peakMonthBranches: topMonths,
      triggerEventIds: [],
      clauseKey: 'bazi:dynamic.window.relocation_academic',
    });
  }
  return windows;
}

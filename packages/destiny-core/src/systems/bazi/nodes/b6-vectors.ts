import {
  findStemByShishen,
  getStemMeta,
  HEAVENLY_STEMS,
  WUXING_ORDER,
  wuxingControls,
  wuxingGenerates,
  type HeavenlyStemCode,
  type ShishenCode,
  type Wuxing,
} from '../../../primitives/index.js';
import type {
  QiongtongBranchCondition,
  QiongtongGridEntry,
} from '../registries/qiongtong-wood-fire.registry.js';
import { ZIPING_PATTERN_REGISTRY } from '../registries/ziping-patterns.registry.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B4StrengthPayload,
  B5PatternPayload,
  B6UsefulGodPayload,
  BaziPillarSlot,
} from '../types.js';

export function zeroWuxingVec(): Record<Wuxing, number> {
  return { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
}

export function clampUnitWeight(val: number): number {
  return Number(Math.max(-1, Math.min(1, val)).toFixed(4));
}

function matchesQtCondition(
  cond: QiongtongBranchCondition,
  exposed: ReadonlySet<HeavenlyStemCode>,
  hidden: ReadonlySet<HeavenlyStemCode>,
): boolean {
  const okAll = !cond.whenExposedAll || cond.whenExposedAll.every((x) => exposed.has(x));
  const okAny =
    !cond.whenExposedAny ||
    (cond.whenExposedAny.length > 0 && cond.whenExposedAny.some((x) => exposed.has(x)));
  if (!okAll || !okAny) {
    return false;
  }
  const okHid =
    !cond.whenHiddenAny ||
    (!cond.whenHiddenAny.some((x) => exposed.has(x)) &&
      cond.whenHiddenAny.some((x) => hidden.has(x)));
  const okAbs =
    !cond.whenAbsentAll || cond.whenAbsentAll.every((x) => !exposed.has(x) && !hidden.has(x));
  return okHid && okAbs;
}

function resolveQtMatchedBranch(
  entry: QiongtongGridEntry,
  exposed: ReadonlySet<HeavenlyStemCode>,
  hidden: ReadonlySet<HeavenlyStemCode>,
): B6UsefulGodPayload['qiongtongMatchedBranch'] {
  if (entry.primaryStems.some((x) => exposed.has(x))) {
    return 'primary_exposed';
  }
  if (entry.secondaryStems.some((x) => exposed.has(x))) {
    return 'secondary_exposed';
  }
  const anyTuning = [...entry.primaryStems, ...entry.secondaryStems];
  return anyTuning.some((x) => hidden.has(x)) ? 'hidden_only' : 'lacking_tuning';
}

function applyStemSetsToVector(entry: QiongtongGridEntry, vec: Record<Wuxing, number>): void {
  for (const st of HEAVENLY_STEMS) {
    if (entry.primaryStems.includes(st.code)) {
      vec[st.wuxing] = Math.max(vec[st.wuxing], 0.95);
    } else if (entry.secondaryStems.includes(st.code)) {
      vec[st.wuxing] = Math.max(vec[st.wuxing], 0.55);
    }
    if (entry.tabooStems.includes(st.code)) {
      vec[st.wuxing] = Math.min(vec[st.wuxing], -0.75);
    }
  }
}

export function evaluateQiongtongTree(
  entry: QiongtongGridEntry,
  b1: B1NatalChartPayload,
  b2: B2ShishenSilingPayload,
): {
  readonly matchedBranch: B6UsefulGodPayload['qiongtongMatchedBranch'];
  readonly meritScore: number;
  readonly vector: Readonly<Record<Wuxing, number>>;
} {
  const exposed = new Set<HeavenlyStemCode>();
  const hidden = new Set<HeavenlyStemCode>();
  const slots: readonly BaziPillarSlot[] = ['year', 'month', 'day', 'hour'];

  for (const s of slots) {
    const p = b1.pillars[s];
    if (p && s !== 'day') {
      exposed.add(p.stemCode);
    }
    const info = b2.pillarShishen[s];
    for (const h of info ? info.hiddenStems : []) {
      hidden.add(h.stemCode);
    }
  }

  let merit = 50;
  for (const cond of entry.conditions) {
    if (matchesQtCondition(cond, exposed, hidden)) {
      merit += cond.meritDelta;
    }
  }

  const vec = zeroWuxingVec();
  applyStemSetsToVector(entry, vec);
  if (b2.climate.needsFireWarming) {
    vec.fire = clampUnitWeight(vec.fire + 0.35);
    vec.water = clampUnitWeight(vec.water - 0.35);
  } else if (b2.climate.needsWaterCooling) {
    vec.water = clampUnitWeight(vec.water + 0.35);
    vec.fire = clampUnitWeight(vec.fire - 0.35);
  }

  return {
    matchedBranch: resolveQtMatchedBranch(entry, exposed, hidden),
    meritScore: Math.max(0, Math.min(100, merit)),
    vector: vec,
  };
}

function buildSpecialFuyiVector(
  dmWx: Wuxing,
  b5: B5PatternPayload,
): Readonly<Record<Wuxing, number>> {
  const vec = zeroWuxingVec();
  const spec = ZIPING_PATTERN_REGISTRY[b5.patternCode];
  if (b5.category === 'dominant' || b5.category === 'transform') {
    const dom = spec.dominantElement ?? dmWx;
    const domGen = WUXING_ORDER.find((w) => wuxingGenerates(w) === dom) as Wuxing;
    const domCtl = WUXING_ORDER.find((w) => wuxingControls(w) === dom) as Wuxing;
    vec[dom] = 0.95;
    vec[domGen] = 0.75;
    vec[wuxingGenerates(dom)] = 0.65;
    vec[wuxingControls(dom)] = -0.75;
    vec[domCtl] = -0.98;
    return vec;
  }

  const sealWx = WUXING_ORDER.find((w) => wuxingGenerates(w) === dmWx) as Wuxing;
  const outputWx = wuxingGenerates(dmWx);
  const wealthWx = wuxingControls(dmWx);
  const officerWx = WUXING_ORDER.find((w) => wuxingControls(w) === dmWx) as Wuxing;
  vec[dmWx] = -0.9;
  vec[sealWx] = -0.85;

  const followPresets: Readonly<Record<string, readonly [number, number, number]>> = {
    cong_cai: [0.98, 0.8, 0.35],
    cong_sha: [0.78, -0.8, 0.98],
    cong_er: [0.85, 0.98, -0.75],
  };
  const [wScore, oScore, gScore] = followPresets[b5.patternCode] ?? [0.9, 0.75, 0.7];
  vec[wealthWx] = wScore;
  vec[outputWx] = oScore;
  vec[officerWx] = gScore;
  return vec;
}

export function buildFuyiVector(
  dmWx: Wuxing,
  b4: B4StrengthPayload,
  b5: B5PatternPayload,
): Readonly<Record<Wuxing, number>> {
  if (b5.isFollowOrDominant) {
    return buildSpecialFuyiVector(dmWx, b5);
  }
  const vec = zeroWuxingVec();
  const sealWx = WUXING_ORDER.find((w) => wuxingGenerates(w) === dmWx) as Wuxing;
  const outputWx = wuxingGenerates(dmWx);
  const wealthWx = wuxingControls(dmWx);
  const officerWx = WUXING_ORDER.find((w) => wuxingControls(w) === dmWx) as Wuxing;

  if (b4.strengthBand === 'weak' || b4.strengthBand === 'extreme_weak') {
    const needSeal = b4.effectiveWuxingScores[officerWx] >= b4.effectiveWuxingScores[outputWx];
    vec[sealWx] = needSeal ? 0.95 : 0.82;
    vec[dmWx] = needSeal ? 0.82 : 0.92;
    vec[outputWx] = -0.55;
    vec[wealthWx] = -0.82;
    vec[officerWx] = -0.78;
    return vec;
  }
  if (b4.strengthBand === 'strong' || b4.strengthBand === 'extreme_strong') {
    const sealHeavy = b4.effectiveWuxingScores[sealWx] >= b4.effectiveWuxingScores[dmWx] * 0.8;
    vec[officerWx] = sealHeavy ? 0.55 : 0.92;
    vec[outputWx] = 0.86;
    vec[wealthWx] = sealHeavy ? 0.95 : 0.76;
    vec[dmWx] = -0.85;
    vec[sealWx] = -0.8;
    return vec;
  }
  const drainBias = b4.supportRatio >= 0.5 ? 1 : -1;
  vec[outputWx] = 0.45 * drainBias;
  vec[wealthWx] = 0.35 * drainBias;
  vec[sealWx] = -0.4 * drainBias;
  vec[dmWx] = -0.35 * drainBias;
  return vec;
}

export function buildPatternAndTongguanVectors(
  dmStemIdx: number,
  b4: B4StrengthPayload,
  b5: B5PatternPayload,
): {
  readonly patternGuard: Readonly<Record<Wuxing, number>>;
  readonly tongguan: Readonly<Record<Wuxing, number>>;
  readonly hasCombat: boolean;
} {
  const pg = zeroWuxingVec();
  const spec = ZIPING_PATTERN_REGISTRY[b5.patternCode];
  const boostShishen = (codes: readonly ShishenCode[], delta: number): void => {
    for (const c of codes) {
      const wx = getStemMeta(findStemByShishen(dmStemIdx, c)).wuxing;
      pg[wx] = clampUnitWeight(pg[wx] + delta);
    }
  };

  boostShishen(spec.ministerShishen, 0.55);
  if (b5.status === 'BROKEN' || b5.status === 'RESCUED') {
    boostShishen(spec.rescueShishen, 0.45);
  }
  boostShishen(spec.breakingShishen, -0.65);

  const tg = zeroWuxingVec();
  let hasCombat = false;
  for (const attacker of WUXING_ORDER) {
    const defender = wuxingControls(attacker);
    if (b4.effectiveWuxingScores[attacker] >= 16 && b4.effectiveWuxingScores[defender] >= 16) {
      tg[wuxingGenerates(attacker)] = 0.95;
      hasCombat = true;
    }
  }
  return { patternGuard: pg, tongguan: tg, hasCombat };
}

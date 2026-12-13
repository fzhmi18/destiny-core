import { DestinyValidationError } from '../../../types/errors.js';
import {
  HEAVENLY_STEMS,
  WUXING_ORDER,
  type HeavenlyStemCode,
  type Wuxing,
} from '../../../primitives/index.js';
import type { ClauseKey, RuleProfile } from '../../../types/index.js';
import { QIONGTONG_120_MAP } from '../registries/qiongtong-earth-metal-water.registry.js';
import type { QiongtongGridEntry } from '../registries/qiongtong-wood-fire.registry.js';
import type {
  ArbiterConflictNote,
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B4StrengthPayload,
  B5PatternPayload,
  B6UsefulGodPayload,
  UsefulGodTier,
} from '../types.js';
import {
  buildFuyiVector,
  buildPatternAndTongguanVectors,
  clampUnitWeight,
  evaluateQiongtongTree,
  zeroWuxingVec,
} from './b6-vectors.js';

function topElementOf(vec: Readonly<Record<Wuxing, number>>): Wuxing {
  let best: Wuxing = 'wood';
  let bestVal = -Infinity;
  for (const w of WUXING_ORDER) {
    if (vec[w] > bestVal) {
      bestVal = vec[w];
      best = w;
    }
  }
  return best;
}

function resolveArbitrationWeights(
  qtEntry: QiongtongGridEntry,
  b5: B5PatternPayload,
  hasCombat: boolean,
  school: RuleProfile['bazi']['school'],
): {
  readonly wFuyi: number;
  readonly wTiaohou: number;
  readonly wPattern: number;
  readonly wTongguan: number;
} {
  if (b5.isFollowOrDominant) {
    return { wFuyi: 0.78, wTiaohou: 0.06, wPattern: 0.16, wTongguan: 0 };
  }
  const schoolBonus: Readonly<
    Record<RuleProfile['bazi']['school'], readonly [number, number, number, number]>
  > = {
    ziping_pattern: [0, 0, 0.18, 0],
    qiongtong_tiaohou: [0, 0.22, 0, 0],
    ditiansui_balance: [0.16, 0, 0, 0.1],
    blind_zuogong: [0.1, 0, 0.14, 0],
  };
  const [bf, bt, bp, bg] = schoolBonus[school];
  const urgencyMap = { extreme: 0.38, high: 0.28, moderate: 0.18, mild: 0.18 } as const;
  const basePattern = b5.status === 'FORMED' || b5.status === 'RESCUED' ? 0.32 : 0.22;
  return {
    wFuyi: 0.34 + bf,
    wTiaohou: urgencyMap[qtEntry.urgency] + bt,
    wPattern: basePattern + bp,
    wTongguan: (hasCombat ? 0.22 : 0.04) + bg,
  };
}

function assignFiveTiers(weights: Readonly<Record<Wuxing, number>>): {
  readonly tiers: Readonly<Record<Wuxing, UsefulGodTier>>;
  readonly primary: Wuxing;
  readonly joys: readonly Wuxing[];
  readonly taboos: readonly Wuxing[];
} {
  const ranked = [...WUXING_ORDER].sort((a, b) => weights[b] - weights[a]);
  const primary = ranked[0] as Wuxing;
  const second = ranked[1] as Wuxing;
  const third = ranked[2] as Wuxing;
  const fourth = ranked[3] as Wuxing;
  const worst = ranked[4] as Wuxing;
  const thirdTier: UsefulGodTier =
    weights[third] >= 0.25
      ? 'favorable_joy'
      : weights[third] <= -0.35
        ? 'enemy_chou'
        : 'neutral_idle';

  const tiers = {
    [primary]: 'useful_primary',
    [second]: weights[second] >= 0.08 ? 'favorable_joy' : 'neutral_idle',
    [third]: thirdTier,
    [fourth]: weights[fourth] <= -0.1 ? 'enemy_chou' : 'neutral_idle',
    [worst]: 'unfavorable_ji',
  } as Record<Wuxing, UsefulGodTier>;

  return {
    tiers,
    primary,
    joys: WUXING_ORDER.filter((w) => tiers[w] === 'favorable_joy'),
    taboos: WUXING_ORDER.filter((w) => tiers[w] === 'unfavorable_ji' || tiers[w] === 'enemy_chou'),
  };
}

function buildPairConflictNote(
  code: 'TIAOHOU_VS_FUYI' | 'PATTERN_GUARD_VS_FUYI',
  altLayer: 'extreme_tiaohou' | 'pattern_guard',
  altTop: Wuxing,
  fuyiTop: Wuxing,
  primary: Wuxing,
  fuyiScoreOnAlt: number,
  clauseKey: ClauseKey,
): ArbiterConflictNote | null {
  if (altTop === fuyiTop || fuyiScoreOnAlt >= -0.2) {
    return null;
  }
  const altWon = primary === altTop;
  return {
    conflictCode: code,
    winningLayer: altWon ? altLayer : 'fuyi_balance',
    favoredElement: primary,
    suppressedElement: altWon ? fuyiTop : altTop,
    clauseKey,
  };
}

function collectConflictNotes(params: {
  readonly isSpecial: boolean;
  readonly hasCombat: boolean;
  readonly primary: Wuxing;
  readonly taboos: readonly Wuxing[];
  readonly fuyi: Readonly<Record<Wuxing, number>>;
  readonly tiaohou: Readonly<Record<Wuxing, number>>;
  readonly patternGuard: Readonly<Record<Wuxing, number>>;
  readonly tongguan: Readonly<Record<Wuxing, number>>;
}): readonly ArbiterConflictNote[] {
  const tiaohouTop = topElementOf(params.tiaohou);
  if (params.isSpecial) {
    return params.tiaohou[params.primary] < 0
      ? [
          {
            conflictCode: 'SPECIAL_TREND_OVERRIDES_BALANCE',
            winningLayer: 'special_trend',
            favoredElement: params.primary,
            suppressedElement: tiaohouTop,
            clauseKey: 'bazi:arbiter.special_overrides_tiaohou',
          },
        ]
      : [];
  }

  const fuyiTop = topElementOf(params.fuyi);
  const patternTop = topElementOf(params.patternGuard);
  const notes: ArbiterConflictNote[] = [];

  const n1 = buildPairConflictNote(
    'TIAOHOU_VS_FUYI',
    'extreme_tiaohou',
    tiaohouTop,
    fuyiTop,
    params.primary,
    params.fuyi[tiaohouTop],
    'bazi:arbiter.tiaohou_vs_fuyi',
  );
  if (n1) notes.push(n1);

  const n2 = buildPairConflictNote(
    'PATTERN_GUARD_VS_FUYI',
    'pattern_guard',
    patternTop,
    fuyiTop,
    params.primary,
    params.fuyi[patternTop],
    'bazi:arbiter.pattern_vs_fuyi',
  );
  if (n2) notes.push(n2);

  if (params.hasCombat) {
    notes.push({
      conflictCode: 'TONGGUAN_BRIDGES_COMBAT',
      winningLayer: 'tongguan',
      favoredElement: topElementOf(params.tongguan),
      suppressedElement: params.taboos[0] ?? 'metal',
      clauseKey: 'bazi:arbiter.tongguan_bridge',
    });
  }
  return notes;
}

function resolveDominantLayer(
  isSpecial: boolean,
  qtEntry: QiongtongGridEntry,
  hasCombat: boolean,
  wTiaohou: number,
  wPattern: number,
  wFuyi: number,
  tongguan: Readonly<Record<Wuxing, number>>,
  finalWeights: Readonly<Record<Wuxing, number>>,
): B6UsefulGodPayload['dominantArbitrationLayer'] {
  if (isSpecial) return 'special_trend';
  if (qtEntry.urgency === 'extreme' && wTiaohou >= wPattern) return 'extreme_tiaohou';
  if (hasCombat && topElementOf(tongguan) === topElementOf(finalWeights)) return 'tongguan';
  return wPattern >= wFuyi ? 'pattern_guard' : 'fuyi_balance';
}

function buildFinalStemWeights(
  qtEntry: QiongtongGridEntry,
  isSpecial: boolean,
  finalElementWeights: Readonly<Record<Wuxing, number>>,
): Readonly<Record<HeavenlyStemCode, number>> {
  const out = {} as Record<HeavenlyStemCode, number>;
  for (const st of HEAVENLY_STEMS) {
    let bonus = 0;
    if (!isSpecial) {
      if (qtEntry.primaryStems.includes(st.code)) bonus = 0.14;
      else if (qtEntry.secondaryStems.includes(st.code)) bonus = 0.07;
      else if (qtEntry.tabooStems.includes(st.code)) bonus = -0.12;
    }
    out[st.code] = clampUnitWeight(finalElementWeights[st.wuxing] + bonus);
  }
  return out;
}

export function evaluateB6QiongtongArbiter(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b4: B4StrengthPayload;
  readonly b5: B5PatternPayload;
  readonly profile: RuleProfile;
}): B6UsefulGodPayload {
  const { b1, b2, b4, b5, profile } = params;
  const gridKey = `${b2.dayMasterCode}_${b1.pillars.month.branchCode}` as const;
  const qtEntry = QIONGTONG_120_MAP.get(gridKey);
  if (!qtEntry) {
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      `Missing Qiongtong 120-grid entry for "${gridKey}".`,
    );
  }

  const qtEval = evaluateQiongtongTree(qtEntry, b1, b2);
  const fuyi = buildFuyiVector(b2.dayMasterWuxing, b4, b5);
  const { patternGuard, tongguan, hasCombat } = buildPatternAndTongguanVectors(
    b2.dayMasterStemIndex,
    b4,
    b5,
  );
  const { wFuyi, wTiaohou, wPattern, wTongguan } = resolveArbitrationWeights(
    qtEntry,
    b5,
    hasCombat,
    profile.bazi.school,
  );

  const wSum = wFuyi + wTiaohou + wPattern + wTongguan;
  const finalElementWeights = zeroWuxingVec();
  for (const wx of WUXING_ORDER) {
    finalElementWeights[wx] = clampUnitWeight(
      (fuyi[wx] * wFuyi +
        qtEval.vector[wx] * wTiaohou +
        patternGuard[wx] * wPattern +
        tongguan[wx] * wTongguan) /
        wSum,
    );
  }

  const dominantArbitrationLayer = resolveDominantLayer(
    b5.isFollowOrDominant,
    qtEntry,
    hasCombat,
    wTiaohou,
    wPattern,
    wFuyi,
    tongguan,
    finalElementWeights,
  );

  const { tiers, primary, joys, taboos } = assignFiveTiers(finalElementWeights);
  const conflictNotes = collectConflictNotes({
    isSpecial: b5.isFollowOrDominant,
    hasCombat,
    primary,
    taboos,
    fuyi,
    tiaohou: qtEval.vector,
    patternGuard,
    tongguan,
  });

  return {
    qiongtongGridKey: gridKey,
    qiongtongPrimaryStems: qtEntry.primaryStems,
    qiongtongSecondaryStems: qtEntry.secondaryStems,
    qiongtongMatchedBranch: qtEval.matchedBranch,
    qiongtongMeritScore: qtEval.meritScore,
    dimensionVectors: { fuyi, tiaohou: qtEval.vector, patternGuard, tongguan },
    finalElementWeights,
    finalStemWeights: buildFinalStemWeights(qtEntry, b5.isFollowOrDominant, finalElementWeights),
    elementTiers: tiers,
    primaryUsefulElement: primary,
    secondaryJoyElements: joys,
    tabooElements: taboos,
    dominantArbitrationLayer,
    conflictNotes,
    clauseKeys: [qtEntry.clauseKey, ...conflictNotes.map((c) => c.clauseKey)],
  };
}

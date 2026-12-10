import { wuxingControls, type ShishenCode } from '../../../primitives/index.js';
import type { ClauseKey } from '../../../types/index.js';
import {
  INDUSTRY_BY_WUXING,
  PERSONALITY_COMBO_REGISTRY,
  SHISHEN_TEMPERAMENT_TAGS,
} from '../registries/static-diagnostics.registry.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationsZuogongPayload,
  B4StrengthPayload,
  B5PatternPayload,
  B6UsefulGodPayload,
  BaziPillarSlot,
  PatternLifecycleStatus,
  StaticDiagnosticFinding,
  VaultStatus,
} from '../types.js';

function clampScore100(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

const PATTERN_SCORE_DELTA: Readonly<Record<PatternLifecycleStatus, number>> = {
  FORMED: 14,
  RESCUED: 10,
  STRAINED: 2,
  BROKEN: -10,
};

const VAULT_BONUS_BY_STATUS: Readonly<Record<VaultStatus, number>> = {
  OPENED_BY_CLASH: 16,
  OPENED_BY_PUNISH: 16,
  CLOSED: 6,
  ENTERING_TOMB: 0,
  DAMAGED: -10,
};

function resolveDominantOuterAndInner(
  b2: B2ShishenSilingPayload,
  fallbackAnchor: ShishenCode,
): { readonly primaryOuter: ShishenCode; readonly daySitPrimary: ShishenCode } {
  const exposedSlots: readonly BaziPillarSlot[] = ['year', 'month', 'hour'];
  let primaryOuter: ShishenCode = fallbackAnchor;
  for (const s of exposedSlots) {
    const info = b2.pillarShishen[s];
    if (info && info.stemShishen !== 'day_master') {
      primaryOuter = info.stemShishen;
      break;
    }
  }
  const dayHidden = b2.pillarShishen.day ? b2.pillarShishen.day.hiddenStems[0] : undefined;
  const daySitPrimary: ShishenCode = dayHidden ? dayHidden.shishen : b2.siling.commanderShishen;
  return { primaryOuter, daySitPrimary };
}

export function evaluatePersonalityDiagnostic(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
}): StaticDiagnosticFinding {
  const { b1, b2, b5, b6 } = params;
  const { primaryOuter, daySitPrimary } = resolveDominantOuterAndInner(b2, b5.anchorShishen);
  const matchedArchetypes = PERSONALITY_COMBO_REGISTRY.filter((arch) =>
    arch.requiredAll.every((req) => b2.shishenCounts[req] >= 0.85),
  );

  const clauseKeys: ClauseKey[] = [
    `bazi:static.personality.outer_${primaryOuter}`,
    `bazi:static.personality.inner_${daySitPrimary}`,
    ...matchedArchetypes.map((a) => a.clauseKey),
  ];

  const patternBoost = Math.max(0, PATTERN_SCORE_DELTA[b5.status]);
  const minggong = b1.auxPalaces.minggong;

  return {
    code: 'personality_talent',
    theme: 'intellect_creativity',
    score: clampScore100(62 + patternBoost + matchedArchetypes.length * 4),
    confidence: b1.threePillarMode ? 'heuristic' : 'derived',
    evidenceNodeIds: [
      'bazi:b1:natal_chart',
      'bazi:b2:shishen_siling',
      'bazi:b5:ziping_pattern',
      'bazi:b6:qiongtong_arbiter',
    ],
    clauseKeys,
    details: {
      anchoredToB6Primary: b6.primaryUsefulElement,
      outerDominantShishen: primaryOuter,
      innerSittingShishen: daySitPrimary,
      monthCommanderShishen: b2.siling.commanderShishen,
      outerTemperamentTag: SHISHEN_TEMPERAMENT_TAGS[primaryOuter].outerTag,
      innerTemperamentTag: SHISHEN_TEMPERAMENT_TAGS[daySitPrimary].innerTag,
      hasOuterInnerContrast: primaryOuter !== daySitPrimary,
      minggongBranch: minggong ? minggong.branchCode : null,
      matchedArchetypes: matchedArchetypes.map((a) => a.code),
    },
  };
}

function classifyWealthMode(counts: B2ShishenSilingPayload['shishenCounts']): string {
  const zc = counts.zhengcai;
  const pc = counts.piancai;
  if (pc > zc + 0.6) return 'venture_leverage_piancai';
  if (zc >= pc && zc >= 0.8) return 'steady_stewardship_zhengcai';
  if (counts.shishen + counts.shangguan >= 1.4) return 'expertise_output_monetization';
  if (counts.zhengguan + counts.qisha >= 1.2) return 'institutional_authority_career';
  return 'collaborative_platform_steady';
}

export function evaluateCareerWealthDiagnostic(params: {
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b4: B4StrengthPayload;
  readonly b5: B5PatternPayload;
  readonly b6: B6UsefulGodPayload;
}): StaticDiagnosticFinding {
  const { b2, b3, b4, b5, b6 } = params;
  const counts = b2.shishenCounts;
  const wealthWx = wuxingControls(b2.dayMasterWuxing);
  const recommendedElements = [b6.primaryUsefulElement, ...b6.secondaryJoyElements];
  const wealthMode = classifyWealthMode(counts);

  const wealthVault = b3.vaults.find((v) => v.storedWuxing === wealthWx);
  const vaultBonus = wealthVault ? VAULT_BONUS_BY_STATUS[wealthVault.status] : 0;

  const shishang = counts.shishen + counts.shangguan;
  const guansha = counts.zhengguan + counts.qisha;
  const bijie = counts.bijian + counts.jiecai;
  const leakRate = b6.tabooElements.includes(b2.dayMasterWuxing) ? 14 : 5;
  const retentionIndex = clampScore100(
    65 + guansha * 12 + shishang * 7 - bijie * leakRate + vaultBonus * 0.5,
  );

  const zuogongBoost = Math.min(
    18,
    b3.zuogongPaths.reduce((acc, p) => acc + p.efficiency * 8, 0),
  );
  const extraBoost =
    (b6.finalElementWeights[wealthWx] > 0 ? 6 : 0) + (b4.supportRatio >= 0.35 ? 4 : 0);
  const careerScore = clampScore100(
    56 + PATTERN_SCORE_DELTA[b5.status] + zuogongBoost + vaultBonus * 0.6 + extraBoost,
  );

  const clauseKeys: ClauseKey[] = [
    `bazi:static.career.mode_${wealthMode}`,
    `bazi:static.career.industry_${b6.primaryUsefulElement}`,
    ...(wealthVault
      ? [`bazi:static.career.vault_${wealthVault.status.toLowerCase()}` as const]
      : []),
  ];

  return {
    code: 'career_wealth',
    theme: 'wealth_resource',
    score: careerScore,
    confidence: 'derived',
    evidenceNodeIds: [
      'bazi:b2:shishen_siling',
      'bazi:b3:relations_zuogong',
      'bazi:b4:strength_ledger',
      'bazi:b5:ziping_pattern',
      'bazi:b6:qiongtong_arbiter',
    ],
    clauseKeys,
    details: {
      anchoredToB6Primary: b6.primaryUsefulElement,
      favorableIndustryElements: recommendedElements,
      recommendedIndustries: recommendedElements.flatMap((wx) => INDUSTRY_BY_WUXING[wx]),
      wealthMode,
      wealthElement: wealthWx,
      hasWealthVault: Boolean(wealthVault),
      wealthVaultStatus: wealthVault ? wealthVault.status : 'NONE',
      wealthRetentionIndex: retentionIndex,
      activeZuogongCount: b3.zuogongPaths.length,
    },
  };
}

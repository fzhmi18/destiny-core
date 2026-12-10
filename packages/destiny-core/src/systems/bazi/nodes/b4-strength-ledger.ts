import {
  getBranchCanggan,
  getBranchMeta,
  getStemMeta,
  getWuxingInteraction,
  WUXING_ORDER,
  type Wuxing,
} from '../../../primitives/index.js';
import type { CangganTableSchool, RuleProfile } from '../../../types/index.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationsZuogongPayload,
  B4StrengthPayload,
  BaziPillarSlot,
  DayMasterStrengthBand,
  NatalPillarDetail,
  PillarStrengthLedgerRow,
} from '../types.js';

const STEM_SLOT_CAP: Readonly<Record<BaziPillarSlot, number>> = {
  year: 6.0,
  month: 9.0,
  day: 0.0,
  hour: 9.0,
};

const BRANCH_SLOT_CAP: Readonly<Record<BaziPillarSlot, number>> = {
  year: 6.0,
  month: 8.0,
  day: 11.0,
  hour: 7.0,
};

const WET_EARTH_DELTA: Partial<Readonly<Record<Wuxing, number>>> = { water: 8.0, fire: -4.0 };
const DRY_EARTH_DELTA: Partial<Readonly<Record<Wuxing, number>>> = {
  fire: 8.0,
  metal: -6.0,
  water: -3.0,
};

function scoreSeasonalCommand(
  dmWuxing: Wuxing,
  monthBranchIndex: number,
  commanderWuxing: Wuxing,
): number {
  const relMonth = getWuxingInteraction(dmWuxing, getBranchMeta(monthBranchIndex).wuxing);
  const relCmd = getWuxingInteraction(dmWuxing, commanderWuxing);
  const baseByRel: Readonly<Record<typeof relMonth, number>> = {
    same: 42.0,
    generated_by: 34.0,
    generates: 13.5,
    controls: 10.0,
    controlled_by: 8.0,
  };

  const isWetEarth = monthBranchIndex === 1 || monthBranchIndex === 4;
  const isDryEarth = monthBranchIndex === 7 || monthBranchIndex === 10;
  const earthAdj = isWetEarth
    ? (WET_EARTH_DELTA[dmWuxing] ?? 0)
    : isDryEarth
      ? (DRY_EARTH_DELTA[dmWuxing] ?? 0)
      : 0;
  const cmdAdj = relCmd === 'same' ? 2.0 : relCmd === 'generated_by' ? 1.5 : 0;

  return Math.max(
    4.0,
    Math.min(44.0, Number((baseByRel[relMonth] + earthAdj + cmdAdj).toFixed(4))),
  );
}

function classifyStrengthBand(
  supportRatio: number,
  rootSupportScore: number,
  stemSupportScore: number,
): DayMasterStrengthBand {
  if (supportRatio < 0.18 && rootSupportScore < 4.5) {
    return 'extreme_weak';
  }
  if (supportRatio < 0.43) {
    return 'weak';
  }
  if (supportRatio <= 0.57) {
    return 'balanced';
  }
  if (supportRatio > 0.82 && rootSupportScore + stemSupportScore >= 24) {
    return 'extreme_strong';
  }
  return 'strong';
}

function computeBranchClashPenalty(slot: BaziPillarSlot, b3: B3RelationsZuogongPayload): number {
  const clashed = b3.relations.some(
    (r) =>
      r.relationType === 'BRANCH_LIUCHONG' &&
      r.state === 'ACTIVE' &&
      r.participantSlots.includes(slot),
  );
  return clashed ? 0.68 : 1.0;
}

function scoreBranchCangganSupport(params: {
  readonly branchIndex: number;
  readonly slot: BaziPillarSlot;
  readonly dmWuxing: Wuxing;
  readonly clashFactor: number;
  readonly cangganSchool: CangganTableSchool;
  readonly effectiveWuxingScores: Record<Wuxing, number>;
  readonly rawPresence: Set<Wuxing>;
}): { readonly branchSelf: number; readonly branchOther: number } {
  const {
    branchIndex,
    slot,
    dmWuxing,
    clashFactor,
    cangganSchool,
    effectiveWuxingScores,
    rawPresence,
  } = params;
  const branchCap = BRANCH_SLOT_CAP[slot];
  const monthMultiplier = slot === 'month' ? 2.2 : 1.0;
  const dryMetalPenalty = dmWuxing === 'metal' && (branchIndex === 7 || branchIndex === 10);
  const genRatio = dryMetalPenalty ? 0.35 : 0.82;

  let branchSelf = 0;
  let branchOther = 0;
  for (const cg of getBranchCanggan(branchIndex, cangganSchool)) {
    const cgWx = getStemMeta(cg.stemIndex).wuxing;
    rawPresence.add(cgWx);
    const slice = branchCap * cg.weight * clashFactor;
    effectiveWuxingScores[cgWx] = Number(
      (effectiveWuxingScores[cgWx] + slice * monthMultiplier).toFixed(4),
    );
    const cgRel = getWuxingInteraction(dmWuxing, cgWx);
    const selfRatio = cgRel === 'same' ? 1.0 : cgRel === 'generated_by' ? genRatio : 0;
    branchSelf += slice * selfRatio;
    branchOther += slice * (1 - selfRatio);
  }
  return { branchSelf, branchOther };
}

function classifyLedgerRowParty(
  totalSelf: number,
  totalOther: number,
): PillarStrengthLedgerRow['party'] {
  if (totalSelf > totalOther * 1.25) return 'self_party';
  if (totalOther > totalSelf * 1.25) return 'other_party';
  return 'mixed';
}

function evaluateSinglePillarContribution(params: {
  readonly slot: BaziPillarSlot;
  readonly p: NatalPillarDetail;
  readonly dmWuxing: Wuxing;
  readonly b3: B3RelationsZuogongPayload;
  readonly cangganSchool: CangganTableSchool;
  readonly seasonalCommandScore: number;
  readonly seasonalOtherScore: number;
  readonly effectiveWuxingScores: Record<Wuxing, number>;
  readonly rawPresence: Set<Wuxing>;
}): {
  readonly row: PillarStrengthLedgerRow;
  readonly stemSelf: number;
  readonly branchSelf: number;
  readonly otherScore: number;
} {
  const { slot, p, dmWuxing, b3, cangganSchool, effectiveWuxingScores, rawPresence } = params;
  rawPresence.add(getStemMeta(p.indices.stemIndex).wuxing);
  rawPresence.add(getBranchMeta(p.indices.branchIndex).wuxing);

  const stemCap = STEM_SLOT_CAP[slot];
  const effStemWx = b3.effectiveStemWuxing[slot] ?? getStemMeta(p.indices.stemIndex).wuxing;
  if (stemCap > 0) {
    effectiveWuxingScores[effStemWx] = Number(
      (effectiveWuxingScores[effStemWx] + stemCap).toFixed(4),
    );
  }

  const stemRel = getWuxingInteraction(dmWuxing, effStemWx);
  const stemFactor = stemRel === 'same' ? 1.0 : stemRel === 'generated_by' ? 0.85 : 0;
  const stemSelf = stemCap * stemFactor;
  const stemOther = stemCap - stemSelf;

  const { branchSelf, branchOther } = scoreBranchCangganSupport({
    branchIndex: p.indices.branchIndex,
    slot,
    dmWuxing,
    clashFactor: computeBranchClashPenalty(slot, b3),
    cangganSchool,
    effectiveWuxingScores,
    rawPresence,
  });

  const seasonalBonus = slot === 'month' ? params.seasonalCommandScore : 0;
  const totalSelf = stemSelf + branchSelf + seasonalBonus;
  const totalOther = stemOther + branchOther + (slot === 'month' ? params.seasonalOtherScore : 0);

  return {
    row: {
      slot,
      stemContribution: Number(stemSelf.toFixed(4)),
      branchContribution: Number(branchSelf.toFixed(4)),
      seasonalCommandBonus: seasonalBonus,
      party: classifyLedgerRowParty(totalSelf, totalOther),
    },
    stemSelf,
    branchSelf,
    otherScore: stemOther + branchOther,
  };
}

export function evaluateB4StrengthLedger(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly profile: RuleProfile;
}): B4StrengthPayload {
  const { b1, b2, b3, profile } = params;
  const dmWuxing = b2.dayMasterWuxing;
  const seasonalCommandScore = scoreSeasonalCommand(
    dmWuxing,
    b1.pillars.month.indices.branchIndex,
    getStemMeta(b2.siling.commanderStemIndex).wuxing,
  );
  const seasonalOtherScore = Number((44.0 - seasonalCommandScore).toFixed(4));

  const effectiveWuxingScores: Record<Wuxing, number> = { ...b3.branchHarmonyBoosts };
  effectiveWuxingScores[dmWuxing] = Number((effectiveWuxingScores[dmWuxing] + 8.0).toFixed(4));
  const rawPresence = new Set<Wuxing>([dmWuxing]);

  let rootSupportScore = 0;
  let stemSupportScore = 0;
  let otherRootAndStemScore = 0;
  const pillarLedger: PillarStrengthLedgerRow[] = [];

  const slots: readonly BaziPillarSlot[] = ['year', 'month', 'day', 'hour'];
  for (const slot of slots) {
    const p = b1.pillars[slot];
    if (!p) {
      continue;
    }
    const res = evaluateSinglePillarContribution({
      slot,
      p,
      dmWuxing,
      b3,
      cangganSchool: profile.primitives.cangganTable,
      seasonalCommandScore,
      seasonalOtherScore,
      effectiveWuxingScores,
      rawPresence,
    });
    stemSupportScore += res.stemSelf;
    rootSupportScore += res.branchSelf;
    otherRootAndStemScore += res.otherScore;
    pillarLedger.push(res.row);
  }

  const selfPartyScore = Number(
    (seasonalCommandScore + rootSupportScore + stemSupportScore).toFixed(4),
  );
  const otherPartyScore = Number((seasonalOtherScore + otherRootAndStemScore).toFixed(4));
  const totalCapacityScore = Number((selfPartyScore + otherPartyScore).toFixed(4));
  const supportRatio = Number((selfPartyScore / Math.max(1, totalCapacityScore)).toFixed(4));

  return {
    seasonalCommandScore,
    rootSupportScore: Number(rootSupportScore.toFixed(4)),
    stemSupportScore: Number(stemSupportScore.toFixed(4)),
    selfPartyScore,
    otherPartyScore,
    totalCapacityScore,
    supportRatio,
    strengthBand: classifyStrengthBand(supportRatio, rootSupportScore, stemSupportScore),
    effectiveWuxingScores,
    missingElements: WUXING_ORDER.filter(
      (w) => !rawPresence.has(w) && effectiveWuxingScores[w] < 0.5,
    ),
    pillarLedger,
  };
}

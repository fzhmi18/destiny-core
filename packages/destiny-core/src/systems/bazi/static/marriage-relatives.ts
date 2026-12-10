import { getBranchMeta, type ShishenCode } from '../../../primitives/index.js';
import type { ClauseKey } from '../../../types/index.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  B3RelationsZuogongPayload,
  B6UsefulGodPayload,
  B7ShenshaPayload,
  BaziPillarSlot,
  StaticDiagnosticFinding,
} from '../types.js';

function clampScore100(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function findSpouseStarSlots(
  b2: B2ShishenSilingPayload,
  spouseStars: readonly [ShishenCode, ShishenCode],
): readonly BaziPillarSlot[] {
  const slots: readonly BaziPillarSlot[] = ['year', 'month', 'day', 'hour'];
  return slots.filter((s) => {
    const info = b2.pillarShishen[s];
    if (!info) return false;
    const stemMatch = info.stemShishen !== 'day_master' && spouseStars.includes(info.stemShishen);
    return stemMatch || info.hiddenStems.some((h) => spouseStars.includes(h.shishen));
  });
}

function inspectSlotRelations(
  b3: B3RelationsZuogongPayload,
  slot: BaziPillarSlot,
): { readonly clashed: boolean; readonly harmonized: boolean; readonly friction: boolean } {
  let clashed = false;
  let harmonized = false;
  let friction = false;
  for (const r of b3.relations) {
    if (!r.participantSlots.includes(slot)) continue;
    if (r.relationType === 'BRANCH_LIUCHONG' && r.state === 'ACTIVE') clashed = true;
    if (
      (r.relationType === 'BRANCH_LIUHE' || r.relationType === 'BRANCH_SANHE') &&
      r.state !== 'BLOCKED'
    ) {
      harmonized = true;
    }
    if (
      (r.relationType === 'BRANCH_SANXING' || r.relationType === 'BRANCH_LIUHAI') &&
      r.state === 'ACTIVE'
    ) {
      friction = true;
    }
  }
  return { clashed, harmonized, friction };
}

function classifyMarriageTiming(
  starSlots: readonly BaziPillarSlot[],
  palaceClashed: boolean,
): 'early' | 'moderate' | 'late' {
  const hasEarly = starSlots.includes('year') || starSlots.includes('month');
  if (hasEarly && !palaceClashed) return 'early';
  const onlyHourOrNone =
    starSlots.length === 0 || (starSlots.length === 1 && starSlots[0] === 'hour');
  return onlyHourOrNone || palaceClashed ? 'late' : 'moderate';
}

export function evaluateMarriageDiagnostic(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b6: B6UsefulGodPayload;
  readonly b7: B7ShenshaPayload;
}): StaticDiagnosticFinding {
  const { b1, b2, b3, b6, b7 } = params;
  const spouseStars: readonly [ShishenCode, ShishenCode] =
    b1.gender === 'male' ? ['zhengcai', 'piancai'] : ['zhengguan', 'qisha'];
  const starSlots = findSpouseStarSlots(b2, spouseStars);
  const dayRel = inspectSlotRelations(b3, 'day');

  const dayBranchWx = getBranchMeta(b1.pillars.day.indices.branchIndex).wuxing;
  const palaceFavored = b6.finalElementWeights[dayBranchWx] > 0;
  const bothStarsHeavy =
    b2.shishenCounts[spouseStars[0]] >= 1.0 && b2.shishenCounts[spouseStars[1]] >= 1.0;
  const wallOutsideTaohua = b7.hits.some(
    (h) => h.shenshaCode === 'taohua' && h.placementTag === 'wall_outside',
  );

  const stabilityDelta =
    (palaceFavored ? 10 : -4) +
    (dayRel.harmonized ? 8 : 0) -
    (dayRel.clashed ? 16 : 0) -
    (dayRel.friction ? 8 : 0) -
    (bothStarsHeavy ? 12 : 0) -
    (b7.bySlot.day.includes('yincha_yangcuo') ? 8 : 0) -
    (wallOutsideTaohua ? 5 : 0);

  const stabilityIndex = clampScore100(68 + stabilityDelta);
  const timingTendency = classifyMarriageTiming(starSlots, dayRel.clashed);
  const palaceClause: ClauseKey = dayRel.clashed
    ? 'bazi:static.marriage.palace_clashed'
    : dayRel.harmonized
      ? 'bazi:static.marriage.palace_harmonized'
      : 'bazi:static.marriage.palace_steady';

  return {
    code: 'marriage_relationship',
    theme: 'relationship_union',
    score: stabilityIndex,
    confidence: 'derived',
    evidenceNodeIds: [
      'bazi:b1:natal_chart',
      'bazi:b2:shishen_siling',
      'bazi:b3:relations_zuogong',
      'bazi:b6:qiongtong_arbiter',
      'bazi:b7:shensha',
    ],
    clauseKeys: [palaceClause, `bazi:static.marriage.timing_${timingTendency}`],
    details: {
      anchoredToB6Primary: b6.primaryUsefulElement,
      gender: b1.gender,
      primarySpouseStar: spouseStars[0],
      secondarySpouseStar: spouseStars[1],
      spouseStarSlots: starSlots,
      spousePalaceBranch: b1.pillars.day.branchCode,
      spousePalaceFavoredByB6: palaceFavored,
      spousePalaceClashed: dayRel.clashed,
      spousePalaceHarmonized: dayRel.harmonized,
      stabilityIndex,
      timingTendency,
    },
  };
}

export function evaluateRelativesDiagnostic(params: {
  readonly b1: B1NatalChartPayload;
  readonly b2: B2ShishenSilingPayload;
  readonly b3: B3RelationsZuogongPayload;
  readonly b6: B6UsefulGodPayload;
}): StaticDiagnosticFinding {
  const { b1, b2, b3, b6 } = params;
  const slots: readonly BaziPillarSlot[] = ['year', 'month', 'day', 'hour'];

  const palaceAssessments = slots.map((slot) => {
    const p = b1.pillars[slot];
    if (!p) {
      return { slot, present: false, harmonyScore: 50, clashed: false };
    }
    const rel = inspectSlotRelations(b3, slot);
    const branchWx = getBranchMeta(p.indices.branchIndex).wuxing;
    const harmonyScore = clampScore100(
      64 +
        b6.finalElementWeights[branchWx] * 16 +
        (rel.harmonized ? 8 : 0) -
        (rel.clashed ? 14 : 0),
    );
    return {
      slot,
      present: true,
      domain: p.palaceDomain,
      periodRangeAges: p.periodRangeAges,
      harmonyScore,
      clashed: rel.clashed,
    };
  });

  const c = b2.shishenCounts;
  const parentsSupport = clampScore100(55 + (c.zhengyin + c.pianyin + c.piancai) * 10);
  const peerFactor = b6.finalElementWeights[b2.dayMasterWuxing] >= 0 ? 12 : -8;
  const peersAlliance = clampScore100(60 + (c.bijian + c.jiecai) * peerFactor);
  const childStarSum = b1.gender === 'male' ? c.zhengguan + c.qisha : c.shishen + c.shangguan;
  const hourHarmony = palaceAssessments[3] ? palaceAssessments[3].harmonyScore : 60;
  const childrenAffinity = clampScore100(58 + childStarSum * 10 + (hourHarmony - 60) * 0.5);

  const avgPalaceScore =
    palaceAssessments.reduce((acc, x) => acc + x.harmonyScore, 0) / palaceAssessments.length;

  return {
    code: 'six_relatives_social',
    theme: 'social_alliance',
    score: clampScore100(avgPalaceScore),
    confidence: b1.threePillarMode ? 'heuristic' : 'derived',
    evidenceNodeIds: [
      'bazi:b1:natal_chart',
      'bazi:b2:shishen_siling',
      'bazi:b3:relations_zuogong',
      'bazi:b6:qiongtong_arbiter',
    ],
    clauseKeys: ['bazi:static.relatives.palace_star_dual_track'],
    details: {
      anchoredToB6Primary: b6.primaryUsefulElement,
      palaceAssessments,
      parentsSupportIndex: parentsSupport,
      peersAllianceIndex: peersAlliance,
      childrenAffinityIndex: childrenAffinity,
    },
  };
}

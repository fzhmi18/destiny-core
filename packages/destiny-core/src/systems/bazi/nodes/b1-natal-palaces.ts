import {
  deriveMonthStemFromYearStem,
  ganzhiFromStemBranch,
  pillarFromGanzhiIndex,
  type CanonicalTimeContext,
  type PillarIndices,
} from '../../../kernel/index.js';
import {
  deriveChangshengStage,
  detectBranchLiuhe,
  getBranchMeta,
  getNayinForGanzhi,
  getStemMeta,
  getXunkongBranches,
  isBranchInXunkong,
  isBranchLiuchong,
} from '../../../primitives/index.js';
import type { RuleProfile } from '../../../types/index.js';
import type {
  AuxPalaceDetail,
  B1NatalChartPayload,
  BaziAuxPalaceSlot,
  BaziGender,
  BaziPillarSlot,
  BaziSystemOptions,
  DayunStep,
  HourSensitivityItem,
  NatalPillarDetail,
  XiaoyunStep,
  XunkongAuditEntry,
  XunkongResolutionState,
} from '../types.js';

const TROPICAL_YEAR_MS = 365.24219 * 86400000;

const PALACE_META: Readonly<
  Record<
    BaziPillarSlot,
    { readonly domain: NatalPillarDetail['palaceDomain']; readonly ages: readonly [number, number] }
  >
> = {
  year: { domain: 'ancestors_parents', ages: [1, 16] },
  month: { domain: 'parents_career', ages: [17, 32] },
  day: { domain: 'self_spouse', ages: [33, 48] },
  hour: { domain: 'children_late', ages: [49, 100] },
};

export function resolveEffectiveMonthPillar(
  timeCtx: CanonicalTimeContext,
  options: BaziSystemOptions,
): { readonly month: PillarIndices; readonly inverted: boolean } {
  const rawMonth = timeCtx.pillars.month;
  const shouldInvert =
    options.hemispherePolicy === 'invert_southern_month' && timeCtx.observer.latitudeDeg < 0;
  if (!shouldInvert) {
    return { month: rawMonth, inverted: false };
  }
  const invertedBranch = (rawMonth.branchIndex + 6) % 12;
  const invertedStem = deriveMonthStemFromYearStem(timeCtx.pillars.year.stemIndex, invertedBranch);
  return {
    month: ganzhiFromStemBranch(invertedStem, invertedBranch),
    inverted: true,
  };
}

function buildNatalPillarDetail(
  slot: BaziPillarSlot,
  indices: PillarIndices,
  dayStemIndex: number,
  profile: RuleProfile,
): NatalPillarDetail {
  const stem = getStemMeta(indices.stemIndex);
  const branch = getBranchMeta(indices.branchIndex);
  const nayin = getNayinForGanzhi(indices.ganzhiIndex);
  const csOpts = {
    changshengYinRule: profile.primitives.changshengYinRule,
    earthWaterCoPalace: profile.primitives.earthWaterCoPalace,
  };
  const meta = PALACE_META[slot];
  return {
    slot,
    indices,
    stemCode: stem.code,
    branchCode: branch.code,
    nayinCode: nayin.code,
    nayinWuxing: nayin.wuxing,
    selfChangsheng: deriveChangshengStage(indices.stemIndex, indices.branchIndex, csOpts).stageCode,
    dayMasterChangsheng: deriveChangshengStage(dayStemIndex, indices.branchIndex, csOpts).stageCode,
    palaceDomain: meta.domain,
    periodRangeAges: meta.ages,
  };
}

function buildAuxPalaceDetail(
  palace: BaziAuxPalaceSlot,
  indices: PillarIndices,
  dayStemIndex: number,
  profile: RuleProfile,
): AuxPalaceDetail {
  return {
    palace,
    indices,
    stemCode: getStemMeta(indices.stemIndex).code,
    branchCode: getBranchMeta(indices.branchIndex).code,
    nayinCode: getNayinForGanzhi(indices.ganzhiIndex).code,
    dayMasterChangsheng: deriveChangshengStage(dayStemIndex, indices.branchIndex, {
      changshengYinRule: profile.primitives.changshengYinRule,
      earthWaterCoPalace: profile.primitives.earthWaterCoPalace,
    }).stageCode,
  };
}

export function deriveAuxPalaces(params: {
  readonly year: PillarIndices;
  readonly month: PillarIndices;
  readonly day: PillarIndices;
  readonly hour: PillarIndices | null;
  readonly profile: RuleProfile;
}): B1NatalChartPayload['auxPalaces'] {
  const { year, month, day, hour, profile } = params;
  const taiyuanIndices = ganzhiFromStemBranch(
    (month.stemIndex + 1) % 10,
    (month.branchIndex + 3) % 12,
  );
  const taixiIndices = ganzhiFromStemBranch((day.stemIndex + 5) % 10, (13 - day.branchIndex) % 12);

  if (!hour) {
    return {
      taiyuan: buildAuxPalaceDetail('taiyuan', taiyuanIndices, day.stemIndex, profile),
      taixi: buildAuxPalaceDetail('taixi', taixiIndices, day.stemIndex, profile),
      minggong: null,
      shengong: null,
    };
  }

  const mingBranch = (5 - month.branchIndex - hour.branchIndex + 24) % 12;
  const mingStem = deriveMonthStemFromYearStem(year.stemIndex, mingBranch);
  const shenBranch = (month.branchIndex + hour.branchIndex + 1) % 12;
  const shenStem = deriveMonthStemFromYearStem(year.stemIndex, shenBranch);

  return {
    taiyuan: buildAuxPalaceDetail('taiyuan', taiyuanIndices, day.stemIndex, profile),
    taixi: buildAuxPalaceDetail('taixi', taixiIndices, day.stemIndex, profile),
    minggong: buildAuxPalaceDetail(
      'minggong',
      ganzhiFromStemBranch(mingStem, mingBranch),
      day.stemIndex,
      profile,
    ),
    shengong: buildAuxPalaceDetail(
      'shengong',
      ganzhiFromStemBranch(shenStem, shenBranch),
      day.stemIndex,
      profile,
    ),
  };
}

function resolveSingleXunkongState(
  slot: BaziPillarSlot,
  branchIdx: number,
  allPillars: readonly { readonly slot: BaziPillarSlot; readonly branchIndex: number }[],
): XunkongResolutionState {
  let hasClash = false;
  let hasHarmony = false;
  let duplicateFill = false;
  for (const other of allPillars) {
    if (other.slot === slot) {
      continue;
    }
    if (other.branchIndex === branchIdx) {
      duplicateFill = true;
    }
    if (isBranchLiuchong(branchIdx, other.branchIndex)) {
      hasClash = true;
    }
    if (detectBranchLiuhe(branchIdx, other.branchIndex) !== null) {
      hasHarmony = true;
    }
  }
  if (hasClash) {
    return 'CLASHED_OPEN';
  }
  if (hasHarmony) {
    return 'HARMONIZED';
  }
  return duplicateFill ? 'FILLED' : 'VOID';
}

function buildXunkongAudit(
  basis: 'year' | 'day',
  refGanzhiIndex: number,
  activePillars: readonly { readonly slot: BaziPillarSlot; readonly branchIndex: number }[],
): XunkongAuditEntry {
  const voidBranches = getXunkongBranches(refGanzhiIndex);
  const slotHits = activePillars
    .filter((p) => p.slot !== basis && isBranchInXunkong(refGanzhiIndex, p.branchIndex))
    .map((p) => ({
      slot: p.slot,
      branchIndex: p.branchIndex,
      resolutionState: resolveSingleXunkongState(p.slot, p.branchIndex, activePillars),
    }));
  return { basis, voidBranches, slotHits };
}

export function computeDayunTimeline(params: {
  readonly timeCtx: CanonicalTimeContext;
  readonly yearPillar: PillarIndices;
  readonly monthPillar: PillarIndices;
  readonly gender: BaziGender;
  readonly profile: RuleProfile;
  readonly dayunCount: number;
}): B1NatalChartPayload['dayun'] {
  const isYangYear = params.yearPillar.stemIndex % 2 === 0;
  const isForward =
    (isYangYear && params.gender === 'male') || (!isYangYear && params.gender === 'female');
  const direction = isForward ? 'forward' : 'backward';
  const stepSign = isForward ? 1 : -1;

  const st = params.timeCtx.solarTerms;
  const rawDistanceMs = isForward
    ? Math.max(0, st.nextMonthJieStartUtcMs - params.timeCtx.utcEpochMs)
    : Math.max(0, params.timeCtx.utcEpochMs - st.monthJieStartUtcMs);
  const jieDistanceSeconds = Number((rawDistanceMs / 1000).toFixed(3));

  const effectiveDays =
    params.profile.bazi.dayunRoundingMode === 'traditional_day_round'
      ? Math.round(rawDistanceMs / 86400000)
      : rawDistanceMs / 86400000;

  // 3 days = 1 year (12 months), 1 day = 4 months, 1 hour = 5 days, 1 minute = 2 hours
  const totalLifeYearsFloat = effectiveDays / 3;
  const totalLifeMonthsFloat = effectiveDays * 4;
  const startOffsetYears = Math.floor(totalLifeMonthsFloat / 12);
  const remMonthsFloat = totalLifeMonthsFloat - startOffsetYears * 12;
  const startOffsetMonths = Math.floor(remMonthsFloat);
  const remDaysFloat = (remMonthsFloat - startOffsetMonths) * 30;
  const startOffsetDays = Math.floor(remDaysFloat);
  const startOffsetHours = Math.round((remDaysFloat - startOffsetDays) * 24);

  const firstDayunStartUtcMs = Math.round(
    params.timeCtx.utcEpochMs + totalLifeYearsFloat * TROPICAL_YEAR_MS,
  );
  const baseAge = Number(totalLifeYearsFloat.toFixed(4));

  const steps: DayunStep[] = [];
  for (let i = 1; i <= params.dayunCount; i += 1) {
    const gz = pillarFromGanzhiIndex(params.monthPillar.ganzhiIndex + i * stepSign);
    const startUtcMs = Math.round(firstDayunStartUtcMs + (i - 1) * 10 * TROPICAL_YEAR_MS);
    const endUtcMs = Math.round(firstDayunStartUtcMs + i * 10 * TROPICAL_YEAR_MS);
    steps.push({
      index: i,
      indices: gz,
      stemCode: getStemMeta(gz.stemIndex).code,
      branchCode: getBranchMeta(gz.branchIndex).code,
      nayinCode: getNayinForGanzhi(gz.ganzhiIndex).code,
      startAgeYears: Number((baseAge + (i - 1) * 10).toFixed(4)),
      endAgeYears: Number((baseAge + i * 10).toFixed(4)),
      startUtcMs,
      endUtcMs,
      startIsoUtc: new Date(startUtcMs).toISOString(),
    });
  }

  return {
    direction,
    jieDistanceSeconds,
    startOffsetYears,
    startOffsetMonths,
    startOffsetDays,
    startOffsetHours,
    firstDayunStartUtcMs,
    firstDayunStartIsoUtc: new Date(firstDayunStartUtcMs).toISOString(),
    steps,
  };
}

function computeXiaoyunSteps(params: {
  readonly anchorPillar: PillarIndices;
  readonly direction: 'forward' | 'backward';
  readonly maxAge: number;
}): readonly XiaoyunStep[] {
  const stepSign = params.direction === 'forward' ? 1 : -1;
  const steps: XiaoyunStep[] = [];
  for (let age = 1; age <= params.maxAge; age += 1) {
    const gz = pillarFromGanzhiIndex(params.anchorPillar.ganzhiIndex + age * stepSign);
    steps.push({
      age,
      indices: gz,
      stemCode: getStemMeta(gz.stemIndex).code,
      branchCode: getBranchMeta(gz.branchIndex).code,
    });
  }
  return steps;
}

export function evaluateB1NatalChart(params: {
  readonly timeCtx: CanonicalTimeContext;
  readonly gender: BaziGender;
  readonly profile: RuleProfile;
  readonly options: BaziSystemOptions;
  readonly hourSensitivityScan?: readonly HourSensitivityItem[];
}): B1NatalChartPayload {
  const { timeCtx, gender, profile, options } = params;
  const yearIdx = timeCtx.pillars.year;
  const { month: monthIdx, inverted } = resolveEffectiveMonthPillar(timeCtx, options);
  const dayIdx = timeCtx.pillars.day;
  const hourIdx = timeCtx.pillars.hour;

  const year = buildNatalPillarDetail('year', yearIdx, dayIdx.stemIndex, profile);
  const month = buildNatalPillarDetail('month', monthIdx, dayIdx.stemIndex, profile);
  const day = buildNatalPillarDetail('day', dayIdx, dayIdx.stemIndex, profile);
  const hour = hourIdx ? buildNatalPillarDetail('hour', hourIdx, dayIdx.stemIndex, profile) : null;

  const activeBranches: { readonly slot: BaziPillarSlot; readonly branchIndex: number }[] = [
    { slot: 'year', branchIndex: yearIdx.branchIndex },
    { slot: 'month', branchIndex: monthIdx.branchIndex },
    { slot: 'day', branchIndex: dayIdx.branchIndex },
    ...(hourIdx ? [{ slot: 'hour' as const, branchIndex: hourIdx.branchIndex }] : []),
  ];

  const dayun = computeDayunTimeline({
    timeCtx,
    yearPillar: yearIdx,
    monthPillar: monthIdx,
    gender,
    profile,
    dayunCount: options.dayunCount,
  });

  const firstStartAge = dayun.steps[0]?.startAgeYears ?? 1;
  const preDayunYearsCount = Math.max(0, Math.ceil(firstStartAge));
  const xiaoyunAnchor = hourIdx ?? dayIdx;
  const xiaoyun = computeXiaoyunSteps({
    anchorPillar: xiaoyunAnchor,
    direction: dayun.direction,
    maxAge: Math.max(12, preDayunYearsCount + 2),
  });

  return {
    gender,
    threePillarMode: hourIdx === null,
    hemispherePolicy: options.hemispherePolicy,
    hemisphereInverted: inverted,
    ...(inverted
      ? { academicControversyClauseKey: 'bazi:hemisphere.southern_inversion_controversy' as const }
      : {}),
    pillars: { year, month, day, hour },
    auxPalaces: deriveAuxPalaces({
      year: yearIdx,
      month: monthIdx,
      day: dayIdx,
      hour: hourIdx,
      profile,
    }),
    xunkong: {
      year: buildXunkongAudit('year', yearIdx.ganzhiIndex, activeBranches),
      day: buildXunkongAudit('day', dayIdx.ganzhiIndex, activeBranches),
    },
    dayun,
    tongxian: {
      activeBeforeAge: firstStartAge,
      rootPillarSlot: firstStartAge <= 8 ? 'year' : 'month',
      preDayunYearsCount,
    },
    xiaoyun,
    hourSensitivityScan: params.hourSensitivityScan ?? [],
  };
}

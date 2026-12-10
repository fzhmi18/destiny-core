import type { CanonicalTimeContext } from '../../../kernel/index.js';
import {
  ALL_SHISHEN,
  deriveShishen,
  getBranchCanggan,
  getStemMeta,
  type ShishenCode,
} from '../../../primitives/index.js';
import type { RuleProfile, SilingTableSchool } from '../../../types/index.js';
import {
  BRANCH_CLIMATE_DELTA,
  MONTH_CLIMATE_BASE,
  SILING_SANMING_TABLE,
  SILING_YUANHAI_TABLE,
  STEM_CLIMATE_DELTA,
} from '../registries/siling.registry.js';
import type {
  B1NatalChartPayload,
  B2ShishenSilingPayload,
  BaziPillarSlot,
  ClimateVector,
  SilingSegmentResolved,
} from '../types.js';

export function resolveMonthSiling(params: {
  readonly monthBranchIndex: number;
  readonly dayMasterStemIndex: number;
  readonly school: SilingTableSchool;
  readonly monthJieStartUtcMs: number;
  readonly nextMonthJieStartUtcMs: number;
  readonly elapsedDaysSinceJie: number;
}): B2ShishenSilingPayload['siling'] {
  const exactSolarMonthDays = Number(
    Math.max(28, (params.nextMonthJieStartUtcMs - params.monthJieStartUtcMs) / 86400000).toFixed(6),
  );
  const table = params.school === 'sanming' ? SILING_SANMING_TABLE : SILING_YUANHAI_TABLE;
  const rawSegments = table[params.monthBranchIndex] ?? [{ stemIndex: 4, nominalDays: 30 }];
  const nominalTotal = rawSegments.reduce((acc, s) => acc + s.nominalDays, 0);

  const clampedElapsed = Math.max(
    0,
    Math.min(exactSolarMonthDays - 1e-9, params.elapsedDaysSinceJie),
  );
  const segments: SilingSegmentResolved[] = [];
  let cursor = 0;
  let commanderStemIndex = rawSegments[rawSegments.length - 1]?.stemIndex ?? 0;
  let commanderFound = false;

  rawSegments.forEach((seg, idx) => {
    const isLast = idx === rawSegments.length - 1;
    const scaledDays = isLast
      ? Number((exactSolarMonthDays - cursor).toFixed(6))
      : Number(((seg.nominalDays / nominalTotal) * exactSolarMonthDays).toFixed(6));
    const startDayOffset = Number(cursor.toFixed(6));
    const endDayOffset = isLast
      ? Number(exactSolarMonthDays.toFixed(6))
      : Number((cursor + scaledDays).toFixed(6));

    const isCommander = !commanderFound && (clampedElapsed < endDayOffset || isLast);
    if (isCommander) {
      commanderFound = true;
      commanderStemIndex = seg.stemIndex;
    }

    segments.push({
      stemIndex: seg.stemIndex,
      stemCode: getStemMeta(seg.stemIndex).code,
      shishen: deriveShishen(params.dayMasterStemIndex, seg.stemIndex),
      nominalDays: seg.nominalDays,
      scaledDays,
      startDayOffset,
      endDayOffset,
      isCommander,
    });
    cursor = endDayOffset;
  });

  return {
    school: params.school,
    exactSolarMonthDays: Number(exactSolarMonthDays.toFixed(6)),
    elapsedDaysSinceJie: Number(params.elapsedDaysSinceJie.toFixed(6)),
    commanderStemIndex,
    commanderStemCode: getStemMeta(commanderStemIndex).code,
    commanderShishen: deriveShishen(params.dayMasterStemIndex, commanderStemIndex),
    segments,
  };
}

function classifyTemperatureBand(cw: number): ClimateVector['temperatureBand'] {
  if (cw <= -8) return 'freezing';
  if (cw <= -3.2) return 'cold';
  if (cw >= 8) return 'scorching';
  if (cw >= 3.2) return 'warm';
  return 'balanced';
}

function classifyMoistureBand(dw: number): ClimateVector['moistureBand'] {
  if (dw <= -7) return 'waterlogged';
  if (dw <= -2.8) return 'damp';
  if (dw >= 7) return 'parched';
  if (dw >= 2.8) return 'dry';
  return 'balanced';
}

function computeClimateVector(
  b1: B1NatalChartPayload,
  timeCtx: CanonicalTimeContext,
): ClimateVector {
  const monthBranch = b1.pillars.month.indices.branchIndex;
  const base = MONTH_CLIMATE_BASE[monthBranch] ?? { coldWarm: 0, dryWet: 0 };
  let coldWarm = base.coldWarm + (timeCtx.diurnal.isDaytime ? 0.8 : -0.8);
  let dryWet = base.dryWet + (timeCtx.diurnal.isDaytime ? 0.4 : -0.4);

  const entries: readonly { readonly slot: BaziPillarSlot; readonly weight: number }[] = [
    { slot: 'year', weight: 0.7 },
    { slot: 'month', weight: 1.1 },
    { slot: 'day', weight: 0.9 },
    { slot: 'hour', weight: 0.85 },
  ];

  const zeroDelta = { coldWarm: 0, dryWet: 0 };
  for (const { slot, weight } of entries) {
    const p = b1.pillars[slot];
    if (!p) {
      continue;
    }
    const sd = STEM_CLIMATE_DELTA[p.indices.stemIndex] ?? zeroDelta;
    const bd = BRANCH_CLIMATE_DELTA[p.indices.branchIndex] ?? zeroDelta;
    coldWarm += (sd.coldWarm * 0.45 + bd.coldWarm * 0.55) * weight;
    dryWet += (sd.dryWet * 0.45 + bd.dryWet * 0.55) * weight;
  }

  const cw = Number(coldWarm.toFixed(4));
  const dw = Number(dryWet.toFixed(4));
  return {
    coldWarmScore: cw,
    dryWetScore: dw,
    temperatureBand: classifyTemperatureBand(cw),
    moistureBand: classifyMoistureBand(dw),
    needsFireWarming: cw <= -3.2,
    needsWaterCooling: cw >= 3.2 || dw >= 4.0,
  };
}

export function evaluateB2ShishenSiling(params: {
  readonly b1: B1NatalChartPayload;
  readonly timeCtx: CanonicalTimeContext;
  readonly profile: RuleProfile;
  readonly silingSchool: SilingTableSchool;
}): B2ShishenSilingPayload {
  const { b1, timeCtx, profile, silingSchool } = params;
  const dmIdx = b1.pillars.day.indices.stemIndex;
  const dmMeta = getStemMeta(dmIdx);

  const counts = Object.fromEntries(ALL_SHISHEN.map((s) => [s, 0])) as Record<ShishenCode, number>;
  const slots: readonly BaziPillarSlot[] = ['year', 'month', 'day', 'hour'];
  const pillarShishen = {} as Record<
    BaziPillarSlot,
    B2ShishenSilingPayload['pillarShishen'][BaziPillarSlot]
  >;

  for (const slot of slots) {
    const p = b1.pillars[slot];
    if (!p) {
      pillarShishen[slot] = null;
      continue;
    }
    const stemShishen =
      slot === 'day' ? ('day_master' as const) : deriveShishen(dmIdx, p.indices.stemIndex);
    if (stemShishen !== 'day_master') {
      counts[stemShishen] = Number((counts[stemShishen] + 1).toFixed(4));
    }

    const hiddenRaw = getBranchCanggan(p.indices.branchIndex, profile.primitives.cangganTable);
    const hiddenStems = hiddenRaw.map((h) => {
      const shishen = deriveShishen(dmIdx, h.stemIndex);
      const slotMultiplier = slot === 'month' ? 1.5 : 1.0;
      counts[shishen] = Number((counts[shishen] + h.weight * slotMultiplier).toFixed(4));
      return {
        stemIndex: h.stemIndex,
        stemCode: getStemMeta(h.stemIndex).code,
        role: h.role,
        weight: h.weight,
        shishen,
      };
    });

    pillarShishen[slot] = { stemShishen, hiddenStems };
  }

  const siling = resolveMonthSiling({
    monthBranchIndex: b1.pillars.month.indices.branchIndex,
    dayMasterStemIndex: dmIdx,
    school: silingSchool,
    monthJieStartUtcMs: timeCtx.solarTerms.monthJieStartUtcMs,
    nextMonthJieStartUtcMs: timeCtx.solarTerms.nextMonthJieStartUtcMs,
    elapsedDaysSinceJie: timeCtx.solarTerms.daysSinceMonthJie,
  });

  return {
    dayMasterStemIndex: dmIdx,
    dayMasterCode: dmMeta.code,
    dayMasterWuxing: dmMeta.wuxing,
    pillarShishen,
    shishenCounts: counts,
    siling,
    climate: computeClimateVector(b1, timeCtx),
  };
}

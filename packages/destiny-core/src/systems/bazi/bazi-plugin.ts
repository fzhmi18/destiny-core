import { z } from 'zod';
import {
  deriveHourStemFromDayStem,
  ganzhiFromStemBranch,
  type CanonicalTimeContext,
  type CandidateHourSlice,
} from '../../kernel/index.js';
import type {
  MetaphysicsSystemPlugin,
  SystemExecutionContext,
  SystemExecutionOutput,
  ThemeSignalProjection,
} from '../../plugin/index.js';
import type { ConfidenceLevel, ObservabilityLimitation, RuleProfile } from '../../types/index.js';
import {
  appendTargetYearDynamicOutput,
  buildCoreAndStaticNodes,
  mapB3AndZuogongEdges,
} from './bazi-graph-builders.js';
import { checkBaziGraphInvariants } from './bazi-invariants.js';
import { evaluateB1NatalChart } from './nodes/b1-natal-palaces.js';
import { evaluateB2ShishenSiling } from './nodes/b2-shishen-siling.js';
import { evaluateB3RelationsZuogong } from './nodes/b3-relations-zuogong.js';
import { evaluateB4StrengthLedger } from './nodes/b4-strength-ledger.js';
import { evaluateB5ZipingPattern } from './nodes/b5-ziping-pattern.js';
import { evaluateB6QiongtongArbiter } from './nodes/b6-qiongtong-arbiter.js';
import { evaluateB7Shensha } from './nodes/b7-shensha.js';
import { evaluateAllBaziStaticDiagnostics } from './static/index.js';
import type {
  BaziGender,
  BaziSystemInput,
  BaziSystemOptions,
  HourSensitivityItem,
} from './types.js';

export const BAZI_SYSTEM_ID = 'bazi' as const;

const baziInputZod = z
  .object({
    gender: z.enum(['male', 'female']).default('male'),
    targetYear: z.number().int().min(1800).max(2300).optional(),
    targetMonthBranchIndex: z.number().int().min(0).max(11).optional(),
    targetDayGanzhiIndex: z.number().int().min(0).max(59).optional(),
    targetHourGanzhiIndex: z.number().int().min(0).max(59).optional(),
  })
  .default({ gender: 'male' });

const baziOptionsZod = z
  .object({
    hemispherePolicy: z
      .enum(['preserve_equatorial_month', 'invert_southern_month'])
      .default('preserve_equatorial_month'),
    silingSchool: z.enum(['yuanhai', 'sanming']).default('yuanhai'),
    dayunCount: z.number().int().min(1).max(12).default(10),
    dayunStemWeight: z.number().min(0.1).max(0.9).default(0.4),
    transitionWindowYears: z.number().min(0.5).max(3).default(1.5),
    enableHourSensitivityScan: z.boolean().default(true),
  })
  .prefault({});

function synthesizeTwelveCandidateSlices(
  timeCtx: CanonicalTimeContext,
): readonly CandidateHourSlice[] {
  if (timeCtx.candidateHourSlices.length > 0) {
    return timeCtx.candidateHourSlices;
  }
  const dayPillar = timeCtx.pillars.day;
  return Array.from({ length: 12 }, (_, hb) => ({
    sliceIndex: hb,
    hourBranchIndex: hb,
    isLateZi: false,
    representativeUtcMs: timeCtx.utcEpochMs,
    dayPillar,
    hourPillar: ganzhiFromStemBranch(deriveHourStemFromDayStem(dayPillar.stemIndex, hb), hb),
  }));
}

export function runTwelveHourSensitivityScan(params: {
  readonly timeCtx: CanonicalTimeContext;
  readonly gender: BaziGender;
  readonly profile: RuleProfile;
  readonly options: BaziSystemOptions;
}): readonly HourSensitivityItem[] {
  const slices = synthesizeTwelveCandidateSlices(params.timeCtx);
  const noScanOpts: BaziSystemOptions = { ...params.options, enableHourSensitivityScan: false };

  return slices.map((sl) => {
    const synthCtx: CanonicalTimeContext = {
      ...params.timeCtx,
      hourKnown: true,
      pillars: { ...params.timeCtx.pillars, day: sl.dayPillar, hour: sl.hourPillar },
    };
    const b1 = evaluateB1NatalChart({
      timeCtx: synthCtx,
      gender: params.gender,
      profile: params.profile,
      options: noScanOpts,
    });
    const b2 = evaluateB2ShishenSiling({
      b1,
      timeCtx: synthCtx,
      profile: params.profile,
      silingSchool: noScanOpts.silingSchool,
    });
    const b3 = evaluateB3RelationsZuogong({ b1, b2 });
    const b4 = evaluateB4StrengthLedger({ b1, b2, b3, profile: params.profile });
    const b5 = evaluateB5ZipingPattern({ b1, b2, b3, b4 });
    const b6 = evaluateB6QiongtongArbiter({ b1, b2, b4, b5, profile: params.profile });
    return {
      sliceIndex: sl.sliceIndex,
      hourBranchIndex: sl.hourBranchIndex,
      isLateZi: sl.isLateZi,
      dayPillar: sl.dayPillar,
      hourPillar: sl.hourPillar,
      strengthBand: b4.strengthBand,
      patternCode: b5.patternCode,
      primaryUsefulElement: b6.primaryUsefulElement,
    };
  });
}

function resolveEffectiveOptions(profile: RuleProfile, raw: BaziSystemOptions): BaziSystemOptions {
  return {
    ...raw,
    hemispherePolicy: profile.bazi.hemispherePolicy ?? raw.hemispherePolicy,
    silingSchool: profile.bazi.silingSchool ?? raw.silingSchool,
    dayunStemWeight: profile.bazi.dayunStemWeight ?? raw.dayunStemWeight,
  };
}

function collectBaziLimitations(
  baseLimits: readonly ObservabilityLimitation[],
  hemisphereInverted: boolean,
  threePillarMode: boolean,
): readonly ObservabilityLimitation[] {
  const limitations: ObservabilityLimitation[] = [...baseLimits];
  if (hemisphereInverted) {
    limitations.push({
      code: 'SOUTHERN_HEMISPHERE_CONTROVERSY',
      systemId: 'bazi',
      affectedNodeIds: [
        'bazi:b1:natal_chart',
        'bazi:b2:shishen_siling',
        'bazi:b6:qiongtong_arbiter',
      ],
      severity: 'warning',
      clauseKey: 'bazi:hemisphere.southern_inversion_controversy',
    });
  }
  if (threePillarMode) {
    limitations.push({
      code: 'UNKNOWN_BIRTH_HOUR_THREE_PILLAR',
      systemId: 'bazi',
      affectedNodeIds: ['bazi:b1:natal_chart'],
      severity: 'warning',
      clauseKey: 'bazi:boundary.unknown_hour_three_pillar',
    });
  }
  return limitations;
}

export const baziPlugin: MetaphysicsSystemPlugin<BaziSystemInput, BaziSystemOptions> = {
  systemId: BAZI_SYSTEM_ID,
  pluginVersion: '1.0.0',
  paradigm: 'A_TIMELINE',
  licenseSpdx: 'MIT',
  requiresQuestionDomain: false,
  inputSchema: {
    parse(data: unknown): BaziSystemInput {
      const p = baziInputZod.parse(data ?? {});
      return {
        gender: p.gender,
        ...(p.targetYear !== undefined ? { targetYear: p.targetYear } : {}),
        ...(p.targetMonthBranchIndex !== undefined
          ? { targetMonthBranchIndex: p.targetMonthBranchIndex }
          : {}),
        ...(p.targetDayGanzhiIndex !== undefined
          ? { targetDayGanzhiIndex: p.targetDayGanzhiIndex }
          : {}),
        ...(p.targetHourGanzhiIndex !== undefined
          ? { targetHourGanzhiIndex: p.targetHourGanzhiIndex }
          : {}),
      };
    },
  },
  optionsSchema: {
    parse(data: unknown): BaziSystemOptions {
      return baziOptionsZod.parse(data ?? {});
    },
  },
  defaultOptions: {
    hemispherePolicy: 'preserve_equatorial_month',
    silingSchool: 'yuanhai',
    dayunCount: 10,
    dayunStemWeight: 0.4,
    transitionWindowYears: 1.5,
    enableHourSensitivityScan: true,
  },
  execute(
    ctx: SystemExecutionContext,
    input: BaziSystemInput,
    rawOptions: BaziSystemOptions,
  ): SystemExecutionOutput {
    const options = resolveEffectiveOptions(ctx.ruleProfile, rawOptions);
    const shouldScan =
      !ctx.timeContext.hourKnown && options.enableHourSensitivityScan && ctx.mode === 'full';
    const hourScan = shouldScan
      ? runTwelveHourSensitivityScan({
          timeCtx: ctx.timeContext,
          gender: input.gender,
          profile: ctx.ruleProfile,
          options,
        })
      : [];

    const b1 = evaluateB1NatalChart({
      timeCtx: ctx.timeContext,
      gender: input.gender,
      profile: ctx.ruleProfile,
      options,
      hourSensitivityScan: hourScan,
    });
    const b2 = evaluateB2ShishenSiling({
      b1,
      timeCtx: ctx.timeContext,
      profile: ctx.ruleProfile,
      silingSchool: options.silingSchool,
    });
    const b3 = evaluateB3RelationsZuogong({ b1, b2 });
    const b4 = evaluateB4StrengthLedger({ b1, b2, b3, profile: ctx.ruleProfile });
    const b5 = evaluateB5ZipingPattern({ b1, b2, b3, b4 });
    const b6 = evaluateB6QiongtongArbiter({ b1, b2, b4, b5, profile: ctx.ruleProfile });
    const b7 = evaluateB7Shensha({ b1, b6, profile: ctx.ruleProfile });
    const statics = evaluateAllBaziStaticDiagnostics({ b1, b2, b3, b4, b5, b6, b7 });

    const baseConf: ConfidenceLevel = b1.threePillarMode
      ? 'heuristic'
      : ctx.timeContext.timeConfidence;
    const nodes = buildCoreAndStaticNodes({
      b1,
      b2,
      b3,
      b4,
      b5,
      b6,
      b7,
      statics,
      baseConf,
      options,
      schoolTag: ctx.ruleProfile.bazi.school,
    });
    const edges = mapB3AndZuogongEdges(b3, baseConf);
    appendTargetYearDynamicOutput({ ctx, input, options, b1, b2, b3, b5, b6, nodes, edges });

    const themeProjections: ThemeSignalProjection[] = statics.allFindings.map((f) => ({
      theme: f.theme,
      deltaWeight: Number(((f.score - 50) / 50).toFixed(4)),
      confidence: f.confidence,
      evidenceNodeIds: f.evidenceNodeIds,
      clauseKey: f.clauseKeys[0] ?? 'bazi:natal.four_pillars_dayun',
    }));

    return {
      systemId: 'bazi',
      paradigm: 'A_TIMELINE',
      nodes,
      edges,
      observabilityLimitations: collectBaziLimitations(
        statics.limitations,
        b1.hemisphereInverted,
        b1.threePillarMode,
      ),
      discreteRagTokens: [
        `bazi:dm:${b2.dayMasterCode}`,
        `bazi:strength:${b4.strengthBand}`,
        `bazi:pattern:${b5.patternCode}:${b5.status.toLowerCase()}`,
        `bazi:qiongtong:${b6.qiongtongGridKey}`,
        `bazi:useful:${b6.primaryUsefulElement}`,
      ],
      themeProjections,
    };
  },
  checkInvariants: checkBaziGraphInvariants,
};

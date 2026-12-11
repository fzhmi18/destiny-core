import { z } from 'zod';
import { MANSIONS_28 } from 'destiny-core/primitives';
import {
  QING_MANSION_BASELINE,
  QING_ZIQI_EPOCH,
  PROJECT_DONGWEI_YEARS,
  PROJECT_ZHULUO_RATES,
} from './registries/baselines.registry.js';
import { GUOLAO_DIGNITY_BASELINE } from './registries/dignities.registry.js';
import { ancientMansionBaseline } from './baselines.js';
import { GUOLAO_HUAYAO_TABLE, QIZHENG_STARS } from './registries/foundation.registry.js';

const degree = z.number().finite().min(0).lt(360);
const positive = z.number().finite().positive();
const status = z.enum(['source_verified', 'source_transcribed', 'custom', 'pending_collation']);
export const MansionBoundarySchema = z
  .object({
    code: z.string().min(1),
    startArcseconds: z.number().int().min(0).lt(1296000),
  })
  .strict();
export const MansionRegistrySchema = z
  .object({
    registryId: z.string().min(1),
    source: z.string().min(1),
    calibrationStatus: status,
    coordinateFrame: z.enum(['tropical_ecliptic_of_date', 'fixed_sidereal']),
    epochUtcIso: z.string().datetime().optional(),
    precessionArcsecondsPerYear: z.number().finite().optional(),
    appliedPrecessionArcseconds: z.number().int().safe().optional(),
    limitations: z.array(z.string()).optional(),
    boundaries: z.array(MansionBoundarySchema).length(28),
  })
  .strict()
  .superRefine((table, ctx) => {
    const codes = new Set(table.boundaries.map((b) => b.code));
    const widths = table.boundaries.map(
      (b, i) =>
        ((table.boundaries[(i + 1) % 28]?.startArcseconds ?? 0) - b.startArcseconds + 1296000) %
        1296000,
    );
    if (codes.size !== 28 || MANSIONS_28.some((m) => !codes.has(m.code)))
      ctx.addIssue({ code: 'custom', message: 'Exactly the 28 L1 mansion codes are required.' });
    if (widths.some((w) => w === 0) || widths.reduce((a, b) => a + b, 0) !== 1296000)
      ctx.addIssue({
        code: 'custom',
        message: 'Mansion boundaries must form one gapless, non-overlapping 360 degree circuit.',
      });
    if (table.boundaries.some((b, i) => b.code !== MANSIONS_28[i]?.code))
      ctx.addIssue({
        code: 'custom',
        message: 'Mansion order must match the L1 registry (Jiao through Zhen).',
      });
  });
export type MansionRegistry = z.infer<typeof MansionRegistrySchema>;
export const ZiqiEpochSchema = z
  .object({
    anchorUtcIso: z.string().datetime(),
    anchorLongitudeDeg: degree,
    periodDays: positive,
    source: z.string().min(1),
    calibrationStatus: status,
  })
  .strict();
export const QizhengDignityRuleSchema = z
  .object({
    ruleId: z.string().min(1),
    star: z.enum(QIZHENG_STARS),
    state: z.enum(['shengdian', 'rumiao', 'wang', 'xi', 'le', 'xian']),
    signIndex: z.number().int().min(0).max(11).nullable(),
    mansionCode: z.string().min(1).nullable(),
    fromDegree: z.number().finite().min(0).max(360),
    untilDegree: z.number().finite().min(0).max(360),
    source: z.string().min(1),
    calibrationStatus: status,
  })
  .strict()
  .refine((r) => r.untilDegree > r.fromDegree, {
    message: 'Dignity interval must be positive and half-open.',
  });
const HuayaoTableSchema = z.array(z.array(z.enum(QIZHENG_STARS)).length(10)).length(10);
export const QizhengRuleProfileSchema = z
  .object({
    profileId: z.string().min(1),
    zodiacAndMansionBasis: z.enum([
      'tropical_yixiang_mansion',
      'sidereal_true_mansion',
      'ancient_fixed_mansion',
    ]),
    mansionRegistry: MansionRegistrySchema.nullable(),
    siderealOffsetDeg: degree,
    siderealOffsetSource: z.string().min(1),
    nodePolicy: z.enum(['true_node', 'mean_node']),
    lilithPolicy: z.enum(['true_apogee', 'mean_apogee']),
    ziqiEpochPolicy: z.enum(['guolao_standard_28y', 'qing_1743_calibration', 'custom_epoch']),
    ziqiEpoch: ZiqiEpochSchema.nullable(),
    huayaoTable: HuayaoTableSchema,
    huayaoSource: z.string().min(1),
    dignityRules: z.array(QizhengDignityRuleSchema),
    limitSystem: z.enum(['dongwei', 'zhuluo', 'both']),
    limits: z
      .object({
        dongweiYears: z.array(positive).length(12),
        entryAgeYears: z.number().finite().min(0).nullable(),
        entryAgeModel: z
          .object({
            referenceDegree: degree,
            yearsAtReference: z.number().finite(),
            yearsPerDegree: z.number().finite(),
          })
          .strict()
          .nullable(),
        startRule: z.enum(['pending_collation', 'explicit_entry_age', 'project_degree_fraction']),
        yearDays: positive,
        annualTableHorizonYears: z.number().int().min(1).max(200),
        zhuluoRatesDegPerYear: z.array(positive).length(3).nullable(),
        zhuluoStartsDeg: z.array(degree).length(3).nullable(),
        zhuluoStartsBasis: z.enum(['absolute', 'life_relative']).default('absolute'),
        source: z.string().min(1),
      })
      .strict(),
    motion: z
      .object({
        stationaryDegPerDay: positive,
        solarProximityDeg: positive.max(30),
        fastRatio: positive,
        nominalDegPerDay: z.array(positive).length(11),
      })
      .strict(),
    geometry: z
      .object({
        conjunctionOrbDeg: positive.max(15),
        oppositionOrbDeg: positive.max(15),
        trineOrbDeg: positive.max(15),
        sameDegreeOrbDeg: positive.max(5),
      })
      .strict(),
    dayAltitudeThresholdDeg: z.number().finite().min(-90).max(90),
    transitSearch: z
      .object({
        stepDays: positive.min(1 / 24).max(1),
        toleranceSeconds: positive.min(0.001).max(60),
      })
      .strict(),
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.ziqiEpochPolicy !== 'guolao_standard_28y' && !p.ziqiEpoch)
      ctx.addIssue({
        code: 'custom',
        path: ['ziqiEpoch'],
        message: 'Selected Ziqi policy requires a complete explicit epoch.',
      });
    if (
      p.limits.startRule === 'explicit_entry_age' &&
      p.limits.entryAgeYears === null &&
      !p.limits.entryAgeModel
    )
      ctx.addIssue({
        code: 'custom',
        path: ['limits'],
        message: 'Explicit starting rule requires entryAgeYears or entryAgeModel.',
      });
    validateCoordinateFrame(p, ctx);
  });
function validateCoordinateFrame(
  p: {
    zodiacAndMansionBasis: string;
    siderealOffsetDeg: number;
    mansionRegistry: MansionRegistry | null;
  },
  ctx: z.RefinementCtx,
) {
  if (
    p.zodiacAndMansionBasis === 'sidereal_true_mansion' &&
    p.mansionRegistry?.coordinateFrame !== 'fixed_sidereal'
  )
    ctx.addIssue({
      code: 'custom',
      path: ['mansionRegistry'],
      message: 'Sidereal mode requires a sidereal distance-star table and explicit offset.',
    });
  if (p.zodiacAndMansionBasis !== 'sidereal_true_mansion' && p.siderealOffsetDeg !== 0)
    ctx.addIssue({
      code: 'custom',
      path: ['siderealOffsetDeg'],
      message: 'Non-sidereal modes require zero zodiac offset.',
    });
  if (
    p.zodiacAndMansionBasis !== 'sidereal_true_mansion' &&
    p.mansionRegistry &&
    p.mansionRegistry.coordinateFrame === 'fixed_sidereal'
  )
    ctx.addIssue({
      code: 'custom',
      path: ['mansionRegistry'],
      message: 'Mansion and zodiac coordinate frames disagree.',
    });
}
export type QizhengRuleProfile = z.infer<typeof QizhengRuleProfileSchema>;
export const DEFAULT_QIZHENG_PROFILE: QizhengRuleProfile = {
  profileId: 'qizheng:qing_transcript:project_limits:v2',
  zodiacAndMansionBasis: 'tropical_yixiang_mansion',
  mansionRegistry: QING_MANSION_BASELINE,
  siderealOffsetDeg: 0,
  siderealOffsetSource: 'tropical equinox of date; no sidereal shift',
  nodePolicy: 'true_node',
  lilithPolicy: 'true_apogee',
  ziqiEpochPolicy: 'qing_1743_calibration',
  ziqiEpoch: QING_ZIQI_EPOCH,
  huayaoTable: GUOLAO_HUAYAO_TABLE.map((row) => [...row]),
  huayaoSource: 'guolao_xingzong:tiangan_huayao_zhengge',
  dignityRules: GUOLAO_DIGNITY_BASELINE,
  limitSystem: 'both',
  limits: {
    dongweiYears: [...PROJECT_DONGWEI_YEARS],
    entryAgeYears: null,
    entryAgeModel: { referenceDegree: 0, yearsAtReference: 15, yearsPerDegree: -0.5 },
    startRule: 'project_degree_fraction',
    yearDays: 365.25,
    annualTableHorizonYears: 120,
    zhuluoRatesDegPerYear: [...PROJECT_ZHULUO_RATES],
    zhuluoStartsDeg: [0, 120, 240],
    zhuluoStartsBasis: 'life_relative',
    source:
      'project:v1; Dongwei wealth 4.5 (verse variant 5); fractional entry; three linear 28-year comparison paths, not historical Zhuluo',
  },
  motion: {
    stationaryDegPerDay: 0.01,
    solarProximityDeg: 8,
    fastRatio: 1,
    nominalDegPerDay: [
      0.9856,
      13.1764,
      0.0831,
      0.524,
      0.0335,
      1.602,
      4.092,
      0.05295,
      0.05295,
      0.1114,
      360 / 10227,
    ],
  },
  geometry: { conjunctionOrbDeg: 3, oppositionOrbDeg: 3, trineOrbDeg: 3, sameDegreeOrbDeg: 1 },
  dayAltitudeThresholdDeg: 0,
  transitSearch: { stepDays: 1, toleranceSeconds: 1 },
};
export const QizhengInputSchema = z
  .object({
    gender: z.enum(['male', 'female']),
    targetTransitYear: z.number().int().min(1600).max(2400).optional(),
    transitSamplesPerYear: z.number().int().min(1).max(366).default(12),
  })
  .strict();
export type QizhengInput = z.infer<typeof QizhengInputSchema>;
export const ANCIENT_QIZHENG_PROFILE: QizhengRuleProfile = {
  ...DEFAULT_QIZHENG_PROFILE,
  profileId: 'qizheng:ancient_normalized_project:v1',
  zodiacAndMansionBasis: 'ancient_fixed_mansion',
  mansionRegistry: ancientMansionBaseline(),
};

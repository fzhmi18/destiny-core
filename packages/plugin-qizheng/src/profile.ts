import { z } from 'zod';
import { MANSIONS_28 } from 'destiny-core/primitives';
import {
  DONGWEI_YEARS,
  GUOLAO_HUAYAO_TABLE,
  QIZHENG_STARS,
} from './registries/foundation.registry.js';

const degree = z.number().finite().min(0).lt(360);
const positive = z.number().finite().positive();
const status = z.enum(['source_verified', 'custom', 'pending_collation']);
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
    ziqiEpochPolicy: z.enum(['guolao_standard_28y', 'custom_epoch']),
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
        startRule: z.enum(['pending_collation', 'explicit_entry_age']),
        yearDays: positive,
        annualTableHorizonYears: z.number().int().min(1).max(200),
        zhuluoRatesDegPerYear: z.array(positive).length(3).nullable(),
        zhuluoStartsDeg: z.array(degree).length(3).nullable(),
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
    if (p.ziqiEpochPolicy === 'custom_epoch' && !p.ziqiEpoch)
      ctx.addIssue({
        code: 'custom',
        path: ['ziqiEpoch'],
        message: 'custom_epoch requires a complete explicit epoch.',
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
  profileId: 'qizheng:guolao:pending-collation:v1',
  zodiacAndMansionBasis: 'tropical_yixiang_mansion',
  mansionRegistry: null,
  siderealOffsetDeg: 0,
  siderealOffsetSource: 'tropical equinox of date; no sidereal shift',
  nodePolicy: 'true_node',
  lilithPolicy: 'true_apogee',
  ziqiEpochPolicy: 'guolao_standard_28y',
  ziqiEpoch: null,
  huayaoTable: GUOLAO_HUAYAO_TABLE.map((row) => [...row]),
  huayaoSource: 'guolao_xingzong:tiangan_huayao_zhengge',
  dignityRules: [],
  limitSystem: 'dongwei',
  limits: {
    dongweiYears: [...DONGWEI_YEARS],
    entryAgeYears: null,
    entryAgeModel: null,
    startRule: 'pending_collation',
    yearDays: 365.25,
    annualTableHorizonYears: 120,
    zhuluoRatesDegPerYear: null,
    zhuluoStartsDeg: null,
    source: 'guolao_xingzong:dongwei_limit_song; start and zhuluo pending_collation',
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

import { z } from 'zod';
import { ALL_QUESTION_DOMAINS } from 'destiny-core/types';
import type { QuestionDomain } from 'destiny-core/types';
import { LiurenCastingContextSchema } from './context.js';

export const LiurenRuleProfileSchema = z
  .object({
    monthGeneralPolicy: z
      .enum(['zhongqi_solar_term', 'true_sun_longitude'])
      .default('zhongqi_solar_term'),
    shehaiPolicy: z
      .enum(['depth_then_mengzhongji', 'mengzhongji_direct'])
      .default('depth_then_mengzhongji'),
    noblemanSong: z
      .enum(['jia_wu_geng_niu_yang', 'jia_yang_wu_geng_niu'])
      .default('jia_wu_geng_niu_yang'),
    dayNightBoundary: z.enum(['mao_you_fixed', 'local_sunrise_sunset']).default('mao_you_fixed'),
  })
  .strict();
export type LiurenRuleProfile = z.infer<typeof LiurenRuleProfileSchema>;
export const DEFAULT_LIUREN_PROFILE: Readonly<LiurenRuleProfile> = Object.freeze(
  LiurenRuleProfileSchema.parse({}),
);

const branch = z.number().int().min(0).max(11);
export const LiurenCastingSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('clock') }).strict(),
  z.object({ kind: z.literal('living_hour'), hourBranchIndex: branch }).strict(),
  z
    .object({
      kind: z.literal('reported_number'),
      number: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
    })
    .strict(),
  z.object({ kind: z.literal('lot') }).strict(),
]);
export const LiurenInputSchema = z
  .object({
    castingContext: LiurenCastingContextSchema.optional(),
    questionDomain: z
      .enum(ALL_QUESTION_DOMAINS as [QuestionDomain, ...QuestionDomain[]])
      .optional(),
    casting: LiurenCastingSchema.default({ kind: 'clock' }),
    participant: z
      .object({
        birthYearGanzhiIndex: z.number().int().min(0).max(59),
        gender: z.enum(['male', 'female']),
        nominalAge: z.number().int().min(1).max(150),
      })
      .strict()
      .optional(),
    timingHorizonDays: z.number().int().min(1).max(366).default(60),
  })
  .strict();
export type LiurenInput = z.infer<typeof LiurenInputSchema>;
export type LiurenOptions = LiurenRuleProfile;
export const LiurenOptionsSchema = LiurenRuleProfileSchema;

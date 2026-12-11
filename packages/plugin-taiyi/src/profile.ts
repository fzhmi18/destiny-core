import { z } from 'zod';

const safeInteger = z.number().int().safe();
export const TaiyiRuleProfileSchema = z
  .object({
    epochSystem: z
      .enum(['tongzong_baojian', 'jinjing_shijing', 'custom_epoch'])
      .default('tongzong_baojian'),
    calcMode: z.enum(['year', 'month', 'day', 'hour', 'life_chart']).default('year'),
    customEpochOffset: safeInteger.optional(),
    jinjingEpochBasis: z
      .enum(['requested_constant', 'siku_724_anchor'])
      .default('requested_constant'),
    dayEpochOffset: safeInteger.default(705595730),
    middlePalacePolicy: z.enum(['skip_five', 'include_five']).default('skip_five'),
    dunPolicy: z.literal('winter_summer_solstice').default('winter_summer_solstice'),
    yearBoundary: z.enum(['lichun', 'civil_january']).default('lichun'),
    countDirection: z.enum(['classical_clockwise', 'follow_dun']).default('classical_clockwise'),
    longCountThreshold: z.union([z.literal(16), z.literal(11)]).default(16),
    geometrySchool: z.enum(['jinjing_v3', 'rendao_698']).default('jinjing_v3'),
    feifuSchool: z.literal('rendao_697_daily_snapshot').default('rendao_697_daily_snapshot'),
    hourDoorCounterBasis: z.literal('l0_accumulated_hours').default('l0_accumulated_hours'),
    rendaoEpoch: z
      .object({
        anchorYear: safeInteger.min(-10000).max(10000).default(1684),
        ancestorFen: safeInteger.positive().default(133235450),
        annualFen: safeInteger.positive().default(3652425),
      })
      .strict()
      .default({}),
  })
  .strict()
  .superRefine((p, ctx) => {
    if ((p.epochSystem === 'custom_epoch') !== (p.customEpochOffset !== undefined))
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Custom epoch requires an exclusive explicit CE year offset.',
      });
  });
export type TaiyiRuleProfile = z.infer<typeof TaiyiRuleProfileSchema>;
export const DEFAULT_TAIYI_PROFILE = TaiyiRuleProfileSchema.parse({});
export const TaiyiInputSchema = z
  .object({
    gender: z.enum(['male', 'female']).optional(),
    accumulationScale: z.enum(['year', 'month', 'day', 'hour']).optional(),
    enableRendaoNatal: z.boolean().optional(),
  })
  .strict();
export type TaiyiInput = z.infer<typeof TaiyiInputSchema>;
export const TaiyiOptionsSchema = TaiyiRuleProfileSchema;
export type TaiyiOptions = TaiyiRuleProfile;

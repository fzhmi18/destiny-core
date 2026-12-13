import { z } from 'zod';
import { TAIYI_DAY_ANCHOR } from './registries/foundation.registry.js';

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
    dayEpochOffset: safeInteger.optional(),
    dayAnchorEpoch: z
      .object({
        anchorCivilDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        civilJdn: safeInteger.positive(),
        accumulatedDay: safeInteger.positive(),
        source: z.string().min(1),
        calibration: z.enum(['explicit_modern_calibration', 'custom']),
      })
      .strict()
      .default(TAIYI_DAY_ANCHOR),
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
      .prefault({}),
  })
  .strict()
  .superRefine((p, ctx) => {
    const anchorMs = Date.parse(`${p.dayAnchorEpoch.anchorCivilDate}T00:00:00Z`);
    if (
      !Number.isFinite(anchorMs) ||
      new Date(anchorMs).toISOString().slice(0, 10) !== p.dayAnchorEpoch.anchorCivilDate ||
      Math.floor(anchorMs / 86400000) + 2440588 !== p.dayAnchorEpoch.civilJdn
    )
      ctx.addIssue({ code: 'custom', message: 'Daily anchor civil date and JDN must agree.' });
    if ((p.dayAnchorEpoch.accumulatedDay - 1) % 60 !== (p.dayAnchorEpoch.civilJdn + 49) % 60)
      ctx.addIssue({
        code: 'custom',
        message: 'Daily anchor must agree with the civil sexagenary phase.',
      });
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

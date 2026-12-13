import { z } from 'zod';
import { ALL_QUESTION_DOMAINS } from 'destiny-core';
import { profileSchema } from './profile.js';
const text = (d: string) => z.string().min(1).max(4096).describe(d);
export const objectSchema = z.record(z.string(), z.unknown()).describe('Frozen core input object');
export const timeSchema = z.object({
  localIso: text('Local Gregorian datetime e.g. 1990-06-15T12:00:00'),
  ianaTimeZone: text('IANA zone e.g. Asia/Shanghai').default('Asia/Shanghai'),
  latitudeDeg: z.number().min(-90).max(90).describe('Latitude degrees'),
  longitudeDeg: z.number().min(-180).max(180).describe('Longitude degrees'),
});
const mode = z.enum(['lite', 'full']).default('lite').describe('Trace mode; default lite');
export const natalSchema = z.object({
  time: timeSchema.describe('Birth time'),
  gender: z.enum(['male', 'female']).describe('Gender for frozen core cycles'),
  systems: z
    .array(z.enum(['bazi', 'ziwei', 'astrology', 'qizheng']))
    .min(1)
    .max(4)
    .describe('Natal systems'),
  mode,
  ruleProfile: profileSchema.optional().describe('Default orthodox profile if omitted'),
  ruleOverlay: z
    .array(objectSchema)
    .max(16)
    .optional()
    .describe('Declarative overlays validated by core'),
});
const ref = z.object({
  graphHash: text('Connection-local cached hash').optional(),
  natal: natalSchema.optional().describe('Stateless alternative to graphHash'),
});
export const schemas = {
  destiny_evaluate_native: z.object({
    time: timeSchema.extend({
      useTrueSolarTime: z.boolean().optional(),
      ziHourMode: z.enum(['roll_day_at_23', 'split_early_late_23', 'roll_day_at_00']).optional(),
    }),
    system: z.enum([
      'bone_weight',
      'kongming',
      'zhuge',
      'temple_lots',
      'xiaoliuren',
      'jinkoujue',
      'huangji_jingshi',
      'wuyun_liuqi',
      'tarot',
      'lenormand',
      'runes',
      'jiazi_oracle',
    ]),
    input: objectSchema,
  }),
  destiny_resolve_mansion27: z.object({ time: timeSchema }),
  destiny_evaluate_mansion27_relation: z.object({
    left: z.number().int().min(0).max(26),
    right: z.number().int().min(0).max(26),
  }),
  destiny_bazhai_personal_directions: z.object({
    birthYear: z.number().int().min(1800).max(2399),
    gender: z.enum(['male', 'female']),
    ruleProfile: z.literal('lichun_life_gua').optional(),
  }),
  destiny_calculate_natal: natalSchema,
  destiny_calculate_divination: z.object({
    time: timeSchema,
    system: z
      .enum(['liuyao', 'qimen', 'meihua', 'liuren', 'tarot', 'lenormand'])
      .describe('Divination system'),
    questionDomain: z.enum(ALL_QUESTION_DOMAINS).describe('Required question domain'),
    castingInput: objectSchema.optional().describe('Explicit casting input'),
    seed: text('Deterministic seed').optional(),
    mode,
  }),
  destiny_calculate_environment: z.object({
    time: timeSchema,
    system: z.enum(['fengshui', 'almanac', 'taiyi']).describe('Environment system'),
    input: objectSchema,
    mode,
  }),
  destiny_project_kline: ref.extend({
    summaryOnly: z.boolean().default(true).describe('Default true omits monthly detail'),
    focusYears: z.array(z.number().int()).max(10).optional().describe('At most 10 Gregorian years'),
    mode,
  }),
  destiny_project_synastry: ref.extend({
    otherGraphHash: text('Other participant graph hash'),
    scenario: z.enum(['romance', 'partnership']).describe('Relationship scenario'),
  }),
  destiny_advise_naming: ref.extend({
    kind: z.enum(['personal', 'brand']).describe('Name kind'),
    surname: text('Surname').optional(),
    givenName: text('Given name').optional(),
    brandName: text('Brand name').optional(),
  }),
  destiny_elect_auspicious: z.object({
    activity: z
      .enum(['marriage', 'opening', 'earthwork', 'moving', 'contract', 'travel', 'cesarean'])
      .describe('Election activity'),
    candidates: z.array(timeSchema).min(1).max(64).describe('Candidate times'),
    participantGraphHashes: z
      .array(text('Participant graph hash'))
      .max(16)
      .describe('Participants'),
    medicalWindow: z
      .object({
        startUtcMs: z.number().describe('Approved window start'),
        endUtcMs: z.number().describe('Approved window end'),
        clinicianApproved: z.literal(true).describe('Clinician approval required'),
      })
      .optional()
      .describe('Mandatory for cesarean'),
  }),
  destiny_compare_rule_profiles: z.object({
    time: timeSchema,
    leftProfile: profileSchema,
    rightProfile: profileSchema,
  }),
  destiny_master_workbench: ref.extend({
    include12ShichenRectification: z.boolean().default(false).describe('Compare 12 birth hours'),
  }),
  destiny_lookup_canon: z.object({
    clauseKeys: z.array(text('Canon clause key')).min(1).max(64).describe('Batch clause keys'),
    locale: z.enum(['zh', 'en']).default('zh').describe('Language default zh'),
  }),
  destiny_search_rag_cases: ref.extend({
    topK: z.number().int().min(1).max(20).default(5).describe('Top K default 5'),
  }),
  destiny_verify_ai_claims: ref.extend({
    text: text('Chinese prose or Fact DSL node[ID].field = scalar').optional(),
    claims: z
      .array(
        z.object({
          claimId: text('Claim ID'),
          assertionPredicate: objectSchema,
          claimedConfidence: z
            .enum(['exact', 'derived', 'heuristic'])
            .optional()
            .describe('Claimed confidence'),
        }),
      )
      .max(64)
      .optional()
      .describe('Structured AI claims'),
  }),
};
export type ToolName = keyof typeof schemas;

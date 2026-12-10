import { z } from 'zod';
import type { MetaphysicsSystemPlugin } from 'destiny-core/plugin';
import type { QuestionDomain } from 'destiny-core/types';

export const LiurenInputSchema = z.object({
  questionDomain: z.custom<QuestionDomain>((v) => typeof v === 'string' && v.length > 0),
  birthYearGanzhiIndex: z.number().int().min(0).max(59).optional(),
  gender: z.enum(['male', 'female']).optional(),
});

export const LiurenOptionsSchema = z.object({
  shehaiDepthRule: z.enum(['meng_zhong_ji', 'direct_count']).default('meng_zhong_ji'),
  guirenDayNightBoundary: z.enum(['sunrise_sunset', 'mao_you_fixed']).default('sunrise_sunset'),
});

export type LiurenInput = z.infer<typeof LiurenInputSchema>;
export type LiurenOptions = z.infer<typeof LiurenOptionsSchema>;

/** Phase 5A plugin descriptor stub conforming to MetaphysicsSystemPlugin protocol */
export const liurenPluginStub: MetaphysicsSystemPlugin<LiurenInput, LiurenOptions> = {
  systemId: 'liuren',
  pluginVersion: '0.1.0-phase0',
  paradigm: 'B_DIVINATION',
  licenseSpdx: 'MIT',
  requiresQuestionDomain: true,
  inputSchema: LiurenInputSchema,
  optionsSchema: LiurenOptionsSchema,
  defaultOptions: {
    shehaiDepthRule: 'meng_zhong_ji',
    guirenDayNightBoundary: 'sunrise_sunset',
  },
  execute(_ctx, _input, _options) {
    return {
      systemId: 'liuren',
      paradigm: 'B_DIVINATION',
      nodes: [],
      edges: [],
      observabilityLimitations: [],
      discreteRagTokens: ['liuren:stub:phase0'],
    };
  },
};

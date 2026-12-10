import { z } from 'zod';
import type { MetaphysicsSystemPlugin } from 'destiny-core/plugin';

export const TaiyiInputSchema = z.object({
  accumulationScale: z.enum(['year', 'month', 'day', 'hour']).default('year'),
  enableRendaoNatal: z.boolean().default(false),
});

export const TaiyiOptionsSchema = z.object({
  epochConstantSchool: z.enum(['tongzong_baojian', 'jinjing_shijing']).default('tongzong_baojian'),
});

export type TaiyiInput = z.infer<typeof TaiyiInputSchema>;
export type TaiyiOptions = z.infer<typeof TaiyiOptionsSchema>;

/** Phase 5C plugin descriptor stub conforming to MetaphysicsSystemPlugin protocol */
export const taiyiPluginStub: MetaphysicsSystemPlugin<TaiyiInput, TaiyiOptions> = {
  systemId: 'taiyi',
  pluginVersion: '0.1.0-phase0',
  paradigm: 'D_MACRO_STRATEGIC',
  licenseSpdx: 'MIT',
  requiresQuestionDomain: false,
  inputSchema: TaiyiInputSchema,
  optionsSchema: TaiyiOptionsSchema,
  defaultOptions: {
    epochConstantSchool: 'tongzong_baojian',
  },
  execute(_ctx, _input, _options) {
    return {
      systemId: 'taiyi',
      paradigm: 'D_MACRO_STRATEGIC',
      nodes: [],
      edges: [],
      observabilityLimitations: [
        {
          code: 'TAIYI_MODERN_EMPIRICAL_BOUNDARY',
          systemId: 'taiyi',
          affectedNodeIds: [],
          severity: 'info',
          clauseKey: 'taiyi:boundary.modern_empirical_scope',
        },
      ],
      discreteRagTokens: ['taiyi:stub:phase0'],
    };
  },
};

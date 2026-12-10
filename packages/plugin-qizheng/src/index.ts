import { z } from 'zod';
import type { MetaphysicsSystemPlugin } from 'destiny-core/plugin';

export const QizhengInputSchema = z.object({
  gender: z.enum(['male', 'female']),
  targetTransitYear: z.number().int().optional(),
});

export const QizhengOptionsSchema = z.object({
  mansionCoordinateSystem: z
    .enum(['ecliptic_ancient', 'equatorial_ancient'])
    .default('ecliptic_ancient'),
  ziqiEpochSchool: z.enum(['guolao_standard', 'xingxue_dacheng']).default('guolao_standard'),
});

export type QizhengInput = z.infer<typeof QizhengInputSchema>;
export type QizhengOptions = z.infer<typeof QizhengOptionsSchema>;

/** Phase 5B plugin descriptor stub conforming to MetaphysicsSystemPlugin protocol */
export const qizhengPluginStub: MetaphysicsSystemPlugin<QizhengInput, QizhengOptions> = {
  systemId: 'qizheng',
  pluginVersion: '0.1.0-phase0',
  paradigm: 'A_TIMELINE',
  licenseSpdx: 'MIT',
  requiresQuestionDomain: false,
  inputSchema: QizhengInputSchema,
  optionsSchema: QizhengOptionsSchema,
  defaultOptions: {
    mansionCoordinateSystem: 'ecliptic_ancient',
    ziqiEpochSchool: 'guolao_standard',
  },
  execute(_ctx, _input, _options) {
    return {
      systemId: 'qizheng',
      paradigm: 'A_TIMELINE',
      nodes: [],
      edges: [],
      observabilityLimitations: [],
      discreteRagTokens: ['qizheng:stub:phase0'],
    };
  },
};

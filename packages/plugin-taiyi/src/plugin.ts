import type { MetaphysicsSystemPlugin } from 'destiny-core/plugin';
import type { ObservabilityLimitation } from 'destiny-core/types';
import { calculateTaiyi } from './foundation.js';
import { buildTaiyiGraph } from './graph.js';
import { checkTaiyiInvariants } from './invariants.js';
import { DEFAULT_TAIYI_PROFILE, TaiyiInputSchema, TaiyiRuleProfileSchema } from './profile.js';
import type { TaiyiInput, TaiyiRuleProfile } from './profile.js';

export const taiyiPlugin: MetaphysicsSystemPlugin<TaiyiInput, TaiyiRuleProfile> = {
  systemId: 'taiyi',
  pluginVersion: '0.3.0',
  paradigm: 'D_MACRO_STRATEGIC',
  licenseSpdx: 'MIT',
  requiresQuestionDomain: false,
  inputSchema: TaiyiInputSchema,
  optionsSchema: TaiyiRuleProfileSchema,
  defaultOptions: DEFAULT_TAIYI_PROFILE,
  execute(ctx, input, profile) {
    const c = calculateTaiyi(ctx.timeContext, input, profile);
    const codes: ObservabilityLimitation['code'][] = [
      'TAIYI_MODERN_EMPIRICAL_BOUNDARY',
      'TAIYI_PENDING_CLASSICAL_COLLATION',
      'TAIYI_CLASSICAL_TABLE_DISAGREEMENTS',
    ];
    if (c.profile.calcMode === 'life_chart') codes.push('taiyi_life_chart_classical_heuristic');
    if (c.profile.calcMode === 'day' || c.profile.calcMode === 'hour')
      codes.push('TAIYI_DAY_ANCHOR_PENDING_COLLATION');
    if (
      c.profile.epochSystem === 'jinjing_shijing' &&
      c.profile.jinjingEpochBasis === 'requested_constant'
    )
      codes.push('TAIYI_REQUESTED_EPOCH_VARIANT');
    if (c.profile.countDirection === 'follow_dun') codes.push('TAIYI_REVERSED_COUNT_VARIANT');
    if (c.profile.middlePalacePolicy === 'include_five') codes.push('TAIYI_CENTRAL_PALACE_VARIANT');
    const observabilityLimitations: ObservabilityLimitation[] = codes.map((code) => ({
      code,
      systemId: 'taiyi',
      affectedNodeIds: ['taiyi:TY1', 'taiyi:TY2', 'taiyi:TY3', 'taiyi:TY4'],
      severity: 'info',
      clauseKey: 'taiyi:boundary.modern_empirical_scope',
    }));
    return {
      systemId: 'taiyi',
      paradigm: 'D_MACRO_STRATEGIC',
      ...buildTaiyiGraph(c),
      observabilityLimitations,
      discreteRagTokens: [
        `taiyi:mode:${c.profile.calcMode}`,
        `taiyi:epoch:${c.profile.epochSystem}`,
        `taiyi:dun:${c.foundation.solstice.dun}`,
        ...(c.foundation.layout ? [`taiyi:bureau:${c.foundation.layout.bureau}`] : []),
        ...(c.geometry?.hits.map((h) => `taiyi:pattern:${h.ruleId}`) ?? []),
      ],
    };
  },
  checkInvariants: checkTaiyiInvariants,
};
/** @deprecated Compatibility name now executes the actual four-node plugin. */
export const taiyiPluginStub = taiyiPlugin;

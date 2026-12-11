import type { MetaphysicsSystemPlugin } from 'destiny-core/plugin';
import type { ObservabilityLimitation } from 'destiny-core/types';
import { buildQizhengChart } from './chart.js';
import { evaluateQizhengPatterns } from './evaluator.js';
import { buildQizhengGraph } from './graph.js';
import { checkQizhengInvariants } from './invariants.js';
import { buildQizhengLimits } from './limits.js';
import {
  DEFAULT_QIZHENG_PROFILE,
  QizhengInputSchema,
  QizhengRuleProfileSchema,
} from './profile.js';
import type { QizhengInput, QizhengRuleProfile } from './profile.js';
import { evaluateQizhengRelationships } from './relationships.js';
import { diagnoseQizheng } from './static.js';
import { sampleQizhengTransits } from './transits.js';

export const qizhengPlugin: MetaphysicsSystemPlugin<QizhengInput, QizhengRuleProfile> = {
  systemId: 'qizheng',
  pluginVersion: '0.2.0',
  paradigm: 'A_TIMELINE',
  licenseSpdx: 'MIT',
  requiresQuestionDomain: false,
  inputSchema: QizhengInputSchema,
  optionsSchema: QizhengRuleProfileSchema,
  defaultOptions: DEFAULT_QIZHENG_PROFILE,
  execute(ctx, rawInput, rawProfile) {
    const input = QizhengInputSchema.parse(rawInput),
      profile = QizhengRuleProfileSchema.parse(rawProfile);
    const chart = buildQizhengChart(ctx.timeContext, profile),
      relations = evaluateQizhengRelationships(chart);
    const patterns = evaluateQizhengPatterns(chart),
      diagnostics = diagnoseQizheng(chart, relations);
    const limits = buildQizhengLimits(chart),
      transits = sampleQizhengTransits(chart, input, ctx.timeContext.ianaTimeZone);
    const observabilityLimitations: ObservabilityLimitation[] = [
      {
        code: 'MEDICAL_DIAGNOSIS_PROHIBITED',
        systemId: 'qizheng',
        affectedNodeIds: ['qizheng:QZ3'],
        severity: 'critical_boundary',
        clauseKey: 'ethics:medical_diagnosis_prohibited',
      },
      {
        code: 'QIZHENG_PENDING_COLLATION',
        systemId: 'qizheng',
        affectedNodeIds: ['qizheng:QZ1', 'qizheng:QZ2', 'qizheng:QZ3', 'qizheng:QZ4'],
        severity: 'warning',
        clauseKey: 'qizheng:boundary.pending_collation',
      },
    ];
    return {
      systemId: 'qizheng',
      paradigm: 'A_TIMELINE',
      ...buildQizhengGraph(chart, relations, patterns, diagnostics, limits, transits, input),
      observabilityLimitations,
      discreteRagTokens: [
        `qizheng:life:${chart.lifeBranch}`,
        `qizheng:degree:${chart.degreeRuler ?? 'pending_collation'}`,
        `qizheng:basis:${profile.zodiacAndMansionBasis}`,
        `qizheng:node:${profile.nodePolicy}`,
        ...patterns.hits.map((h) => h.ruleId),
        ...chart.pendingCollation.map((s) => `qizheng:pending:${s}`),
      ],
    };
  },
  checkInvariants: checkQizhengInvariants,
};
/** @deprecated Legacy descriptor name now mounts the real QZ1-QZ4 plugin. */
export const qizhengPluginStub = qizhengPlugin;

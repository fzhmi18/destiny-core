import { DestinyValidationError } from 'destiny-core/types';
import type { MetaphysicsSystemPlugin, SystemExecutionContext } from 'destiny-core/plugin';
import type { ObservabilityLimitation, QuestionDomain } from 'destiny-core/types';
import { resolveCasting } from './casting.js';
import { evaluateLiurenRules } from './evaluator.js';
import { buildLiurenGraph } from './graph.js';
import { checkLiurenInvariants } from './invariants.js';
import { DEFAULT_LIUREN_PROFILE, LiurenInputSchema, LiurenRuleProfileSchema } from './profile.js';
import type { LiurenInput, LiurenRuleProfile } from './profile.js';
import { evaluateRelationships } from './relationships.js';
import { evaluateTiming } from './timing.js';

function resolveDomain(ctx: SystemExecutionContext, input: LiurenInput): QuestionDomain {
  const domain = ctx.questionDomain ?? input.questionDomain;
  if (!domain)
    throw new DestinyValidationError(
      'ERR_QUESTION_DOMAIN_REQUIRED',
      'Liuren requires an explicit question domain.',
    );
  if (ctx.questionDomain && input.questionDomain && ctx.questionDomain !== input.questionDomain) {
    throw new DestinyValidationError(
      'ERR_QUESTION_DOMAIN_REQUIRED',
      'Liuren input and graph question domains disagree.',
    );
  }
  return LiurenInputSchema.shape.questionDomain.unwrap().parse(domain);
}
export const liurenPlugin: MetaphysicsSystemPlugin<LiurenInput, LiurenRuleProfile> = {
  systemId: 'liuren',
  pluginVersion: '0.2.0',
  paradigm: 'B_DIVINATION',
  licenseSpdx: 'MIT',
  requiresQuestionDomain: true,
  inputSchema: LiurenInputSchema,
  optionsSchema: LiurenRuleProfileSchema,
  defaultOptions: DEFAULT_LIUREN_PROFILE,
  execute(ctx, rawInput, rawProfile) {
    const input = LiurenInputSchema.parse(rawInput);
    const profile = LiurenRuleProfileSchema.parse(rawProfile);
    const domain = resolveDomain(ctx, input);
    const f = resolveCasting(ctx, input, profile);
    const rules = evaluateLiurenRules(f);
    const relationships = evaluateRelationships(f, domain);
    const timing = evaluateTiming(f, rules, ctx.timeContext, input.timingHorizonDays);
    const graph = buildLiurenGraph(ctx, f, rules, relationships, timing);
    const observabilityLimitations: ObservabilityLimitation[] = [
      {
        code: 'LIUREN_INTERPRETIVE_BOUNDARY',
        systemId: 'liuren',
        affectedNodeIds: ['liuren:LR2', 'liuren:LR3'],
        severity: 'info',
        clauseKey: 'liuren:boundary.interpretive',
      },
    ];
    if (!f.life)
      observabilityLimitations.push({
        code: 'LIUREN_MISSING_PARTICIPANT',
        systemId: 'liuren',
        affectedNodeIds: ['liuren:LR3'],
        severity: 'info',
        clauseKey: 'liuren:boundary.missing_participant',
      });
    return {
      systemId: 'liuren',
      paradigm: 'B_DIVINATION',
      ...graph,
      observabilityLimitations,
      discreteRagTokens: [
        `liuren:method:${f.chart.transmission.method}`,
        `liuren:subtype:${f.chart.transmission.subtype}`,
        ...rules.patterns.map((p) => `liuren:pattern:${p}`),
        ...rules.hits.filter((h) => h.ruleId.startsWith('liuren.bifa')).map((h) => h.ruleId),
        ...f.chart.transmission.branches.map((b, i) => `liuren:transmission:${i}:${b}`),
      ],
    };
  },
  checkInvariants: checkLiurenInvariants,
};
/** @deprecated Phase 0 descriptor name retained as an alias of the real plugin. */
export const liurenPluginStub = liurenPlugin;

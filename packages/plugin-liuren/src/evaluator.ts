import type { LiurenFoundation } from './casting.js';
import { collectLiurenFacts } from './facts.js';
import { extendedFacts } from './extended-facts.js';
import { bifaStructuralFacts } from './bifa-facts.js';
import { evaluatePredicate } from './predicate.js';
import type { LiurenFacts, PredicateResult } from './predicate.js';
import { BIFA_REGISTRY } from './registries/bifa.registry.js';
import { LIUREN_PATTERN_REGISTRY } from './registries/patterns.registry.js';
import { castingContextFacts } from './context.js';
import type { LiurenCastingContext } from './context.js';

export interface LiurenRuleHit {
  readonly ruleId: string;
  readonly clauseKey: `liuren:${string}`;
  readonly sourceSection: string;
  readonly evidence: LiurenFacts;
}
function evidence(fields: readonly string[], facts: LiurenFacts): LiurenFacts {
  return Object.fromEntries(fields.map((key) => [key, facts[key] ?? null]));
}
export function evaluateLiurenRules(
  foundation: LiurenFoundation,
  castingContext: LiurenCastingContext | undefined = foundation.castingContext,
) {
  const base: LiurenFacts = {
    ...collectLiurenFacts(foundation),
    ...extendedFacts(foundation),
    ...bifaStructuralFacts(foundation),
    ...castingContextFacts(castingContext),
  };
  const patterns = LIUREN_PATTERN_REGISTRY.map((rule) => ({
    rule,
    ...evaluatePredicate(rule.when, base),
  }));
  const codes = patterns.filter((p) => p.status === 'matched').map((p) => p.rule.code);
  const facts: LiurenFacts = { ...base, patterns: codes };
  const bifa = BIFA_REGISTRY.map((rule) => ({ rule, ...evaluatePredicate(rule.when, facts) }));
  const hits: LiurenRuleHit[] = [
    ...patterns
      .filter((p) => p.status === 'matched')
      .map((p) => ({
        ruleId: `liuren.pattern.${p.rule.code}`,
        clauseKey: `liuren:pattern.${p.rule.code}` as const,
        sourceSection: p.rule.section,
        evidence: evidence(p.fields, facts),
      })),
    ...bifa
      .filter((p) => p.status === 'matched')
      .map((p) => ({
        ruleId: p.rule.ruleId,
        clauseKey: p.rule.clauseKey,
        sourceSection: p.rule.sourceSection,
        evidence: evidence(p.fields, facts),
      })),
  ];
  const statuses = (
    items: readonly (PredicateResult & { rule: { code?: string; ruleId?: string } })[],
  ) =>
    items.map((p) => ({
      ruleId: p.rule.ruleId ?? `liuren.pattern.${p.rule.code}`,
      status: p.fields.some((f) => f.startsWith('context.') && facts[f] === undefined)
        ? ('missing_context' as const)
        : p.status,
      missingFields: p.fields.filter((field) => facts[field] === undefined),
    }));
  return {
    method: foundation.chart.transmission.method,
    patterns: codes,
    hits,
    bifaAudit: statuses(bifa),
    patternAudit: statuses(patterns),
    facts,
  };
}
export type LiurenRuleEvaluation = ReturnType<typeof evaluateLiurenRules>;

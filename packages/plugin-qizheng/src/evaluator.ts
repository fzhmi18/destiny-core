import type { QizhengChart } from './chart.js';
import { QIZHENG_PATTERN_REGISTRY } from './registries/patterns.registry.js';
import type { QizhengPatternRule, QizhengPredicate } from './registries/patterns.registry.js';

export function evaluateQizhengPredicate(p: QizhengPredicate, c: QizhengChart): boolean {
  switch (p.kind) {
    case 'all':
      return p.items.every((x) => evaluateQizhengPredicate(x, c));
    case 'star_sign':
      return c.stars.find((s) => s.star === p.star)?.signIndex === p.sign;
    case 'life_sign_in':
      return p.signs.includes(c.lifeSign);
    case 'same_palace': {
      const a = c.stars.find((s) => s.star === p.stars[0]),
        b = c.stars.find((s) => s.star === p.stars[1]);
      if (!a || !b) return false;
      return a.palaceIndex !== null && a.palaceIndex === b.palaceIndex;
    }
    case 'flank_life': {
      const signs = p.stars.map((name) => c.stars.find((s) => s.star === name)?.signIndex);
      return signs.includes((c.lifeSign + 1) % 12) && signs.includes((c.lifeSign + 11) % 12);
    }
  }
}
export function evaluateQizhengPatterns(
  chart: QizhengChart,
  registry: readonly QizhengPatternRule[] = QIZHENG_PATTERN_REGISTRY,
) {
  const audit = registry.map((rule) => ({
    ruleId: `qizheng.pattern.${rule.id}`,
    calibrationStatus: rule.calibrationStatus,
    matched: rule.predicate ? evaluateQizhengPredicate(rule.predicate, chart) : null,
    ruleRef: {
      ruleId: `qizheng.pattern.${rule.id}`,
      canonSourceId: 'guolao_xingzong',
      sectionCode: rule.sourceSection,
      schoolTag: 'explicit_structural_interpretation',
    },
    clauseKey: `qizheng:pattern.${rule.id}` as const,
  }));
  return {
    audit,
    hits: audit.filter((r) => r.matched === true),
    boundary: 'Structural matches are candidates, not verified successes or real-world outcomes.',
  };
}

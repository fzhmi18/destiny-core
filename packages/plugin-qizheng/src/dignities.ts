import type { QizhengChart } from './chart.js';
import type { QizhengRuleProfile } from './profile.js';
type DignityRule = QizhengRuleProfile['dignityRules'][number];
type StarPosition = QizhengChart['stars'][number];
export function evaluateDignityRule(rule: DignityRule, star: StarPosition): boolean | null {
  if (rule.calibrationStatus === 'pending_collation') return null;
  if (rule.star !== star.star) return false;
  if (star.longitudeDeg === null) return null;
  const coordinate = matchesCoordinate(rule, star);
  if (coordinate !== true) return coordinate;
  const degree = rule.mansionCode !== null ? star.mansion?.offsetDeg : star.longitudeDeg % 30;
  if (degree === undefined) return null;
  return degree >= rule.fromDegree && degree < rule.untilDegree;
}
function matchesCoordinate(rule: DignityRule, star: StarPosition): boolean | null {
  if (rule.signIndex !== null && star.signIndex !== rule.signIndex) return false;
  if (rule.mansionCode !== null && !star.mansion) return null;
  if (rule.mansionCode !== null && star.mansion?.code !== rule.mansionCode) return false;
  return true;
}
export function evaluateConfiguredDignities(chart: QizhengChart, star: StarPosition) {
  const audit = chart.profile.dignityRules
    .filter((r) => r.star === star.star)
    .map((rule) => ({
      ruleId: rule.ruleId,
      state: rule.state,
      source: rule.source,
      calibrationStatus: rule.calibrationStatus,
      clauseKey: `qizheng:dignity.${rule.star}.${rule.state}` as const,
      matched: evaluateDignityRule(rule, star),
    }));
  return {
    audit,
    states: (['shengdian', 'rumiao', 'wang', 'xi', 'le', 'xian'] as const).map((state) => {
      const rules = audit.filter((r) => r.state === state);
      return {
        state,
        matched: rules.length ? matchState(rules) : false,
        coverage: rules.length ? 'registered' : 'not_asserted_in_selected_passages',
      };
    }),
  };
}
function matchState(rules: readonly { matched: boolean | null }[]): boolean | null {
  if (rules.some((r) => r.matched === true)) return true;
  return rules.some((r) => r.matched === null) ? null : false;
}

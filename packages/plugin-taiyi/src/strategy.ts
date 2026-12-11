import { STRATEGY_STATES } from './registries/strategy.registry.js';
export function taiyiStrategicState(
  hits: readonly { readonly family: string; readonly ruleId: string }[],
) {
  const triggered = STRATEGY_STATES.filter((s) => hits.some((h) => h.family === s.family));
  return {
    primary: triggered[0]?.state ?? 'unimpeded_geometry',
    concurrent: [...new Set(triggered.map((s) => s.state))],
    actions: [...new Set(triggered.map((s) => s.action))],
    evidence: hits.map((h) => h.ruleId),
    interpretation: 'modern_operational_heuristic',
  };
}
export function transitionTaiyiStrategy(
  previous: ReturnType<typeof taiyiStrategicState>,
  next: ReturnType<typeof taiyiStrategicState>,
) {
  return {
    from: previous.primary,
    to: next.primary,
    changed: previous.primary !== next.primary,
    entered: next.concurrent.filter((s) => !previous.concurrent.includes(s)),
    exited: previous.concurrent.filter((s) => !next.concurrent.includes(s)),
    previousEvidence: previous.evidence,
    nextEvidence: next.evidence,
  };
}

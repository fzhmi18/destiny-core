import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import type { CanonicalTimeContext } from 'destiny-core/kernel';
import type { LiurenFoundation } from './casting.js';
import { assertIndex, mod12, mod60 } from './math.js';
import { BRANCH_COMBINE } from './registries/foundation.registry.js';
import type { LiurenRuleEvaluation } from './evaluator.js';

export interface TimingCandidate {
  readonly ganzhiIndex: number;
  readonly branch: number;
  readonly calendarDate: string;
  readonly window: {
    readonly startDate: string;
    readonly endDateExclusive: string;
    readonly timezone: string;
  };
  readonly reasons: readonly string[];
  readonly confidence: 'heuristic';
}
function dateAfter(time: CanonicalTimeContext, days: number) {
  const solar = time.effectiveSolarDate;
  return new Date(Date.UTC(solar.year, solar.month - 1, solar.day + days))
    .toISOString()
    .slice(0, 10);
}
export function evaluateTiming(
  f: LiurenFoundation,
  rules: LiurenRuleEvaluation,
  time: CanonicalTimeContext,
  horizon: number,
): readonly TimingCandidate[] {
  assertIndex(horizon - 1, 365, 'timingHorizonDays');
  const c = f.chart;
  const first = c.transmission.branches[0];
  const last = c.transmission.branches[2];
  const wanted = new Map<number, string[]>();
  function add(branch: number, reason: string) {
    wanted.set(branch, [...(wanted.get(branch) ?? []), reason]);
  }
  add(first, `initial:${rules.facts.firstStrength}`);
  add(last, `final:${rules.facts.lastStrength}`);
  for (const b of [first, last])
    if (c.voidBranches.includes(b)) {
      add(b, 'fill_void');
      add(mod12(b + 6), 'clash_void');
    }
  for (const [key, b] of Object.entries({ yima: f.spirits.yima, dingma: f.spirits.dingma })) {
    if (c.transmission.branches.includes(b)) add(b, key);
  }
  if (f.life)
    for (const b of [f.life.natalBranch, f.life.annualBranch]) {
      add(mod12(b + 6), 'life_clash');
      add(BRANCH_COMBINE[b] as number, 'life_combine');
    }
  const candidates: TimingCandidate[] = [];
  for (let i = 1; i <= horizon; i++) {
    const dayIndex = mod60(c.dayGanzhiIndex + i);
    const reasons = wanted.get(dayIndex % 12);
    if (!reasons) continue;
    const calendarDate = dateAfter(time, i);
    // Recompute a representative local noon using L0; do not add 24h UTC across DST.
    const check = resolveCanonicalTimeContext({
      localIso: `${calendarDate}T12:00:00`,
      ianaTimeZone: time.ianaTimeZone,
      ...time.observer,
      useTrueSolarTime: time.policy.useTrueSolarTime,
      ziHourMode: time.policy.ziHourSplitMode,
    });
    candidates.push({
      ganzhiIndex: check.pillars.day.ganzhiIndex,
      branch: check.pillars.day.branchIndex,
      calendarDate,
      window: {
        startDate: calendarDate,
        endDateExclusive: dateAfter(time, i + 1),
        timezone: time.ianaTimeZone,
      },
      reasons,
      confidence: 'heuristic',
    });
  }
  return candidates;
}

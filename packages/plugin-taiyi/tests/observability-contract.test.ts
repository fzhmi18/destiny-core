import { expect, it } from 'vitest';
import type { ObservabilityLimitation } from 'destiny-core/types';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import { buildTaiyiLifeStructure, buildTaiyiLifeChart } from '../src/life.js';
import { classicalTaiyiAdvantage } from '../src/classical-advantage.js';
import { DEFAULT_RENDAO_EPOCH } from '../src/rendao-accumulation.js';
import { buildTaiyiLayout } from '../src/chart.js';
import { computeTaiyiThreeCounts } from '../src/counts.js';
import { DEFAULT_TAIYI_PROFILE } from '../src/profile.js';

it('uses the graph observability contract for every bare life and strategy function', () => {
  const time = resolveCanonicalTimeContext({
    localIso: '2024-08-12T10:30:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.23,
    longitudeDeg: 121.47,
  });
  const structure = buildTaiyiLifeStructure(
    { yearBranch: 4, monthBranch: 8, dayBranch: 6, dayStem: 0, hourBranch: 5 },
    'male',
  );
  const life = buildTaiyiLifeChart(time, 'male', DEFAULT_RENDAO_EPOCH);
  const strategy = classicalTaiyiAdvantage(
    computeTaiyiThreeCounts(buildTaiyiLayout(1, 'yang'), DEFAULT_TAIYI_PROFILE),
    [],
  );
  // This assignment also verifies the public return types without a cast.
  const limitations: readonly (readonly ObservabilityLimitation[])[] = [
    structure.observabilityLimitations,
    life.observabilityLimitations,
    strategy.observabilityLimitations,
  ];
  expect(limitations.map((items) => items.length)).toEqual([1, 3, 2]);
  const zh = createCanonZhLoader(),
    en = createCanonEnLoader();
  for (const limitation of limitations.flat()) {
    expect(limitation.systemId).toBe('taiyi');
    expect(limitation.code).toBeTruthy();
    expect(limitation.severity).toBe('info');
    expect(limitation.affectedNodeIds).toContain('taiyi:TY3');
    expect(zh.lookup(limitation.clauseKey)).toBeDefined();
    expect(en.lookup(limitation.clauseKey)).toBeDefined();
  }
});

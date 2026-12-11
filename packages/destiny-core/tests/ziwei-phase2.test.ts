import { describe, expect, it } from 'vitest';
import { executeDestinyDag, resolveCanonicalTimeContext } from '../src/index.js';
import { buildZiweiSteps, DEFAULT_ZIWEI_PROFILE, adaptIztro } from '../src/systems/ziwei/index.js';
import { astro } from 'iztro';
const time = resolveCanonicalTimeContext({
  localIso: '1990-06-15T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.2,
  longitudeDeg: 121.5,
});
describe('Ziwei DAG', () => {
  it('creates twelve palaces and exactly 48 native flying transformations', () => {
    const graph = executeDestinyDag({ time, customSteps: buildZiweiSteps(time, 'male') });
    expect(graph.nodes.filter((n) => n.kind === 'ziwei_palace')).toHaveLength(12);
    expect(graph.edges.filter((e) => e.relationType === 'SIHUA_FLY')).toHaveLength(48);
    expect(
      graph.nodes.filter(
        (n) =>
          n.kind === 'ziwei_star' && n.payload.borrowed === false && n.payload.category === 'major',
      ),
    ).toHaveLength(14);
  });
  it('does not mutate iztro defaults between rule profiles', () => {
    const a = adaptIztro(time, 'male').toJSON();
    adaptIztro(time, 'male', { ...DEFAULT_ZIWEI_PROFILE, school: 'zhongzhou' });
    expect(adaptIztro(time, 'male').toJSON()).toEqual(a);
  });
  it('normalizes an early leap month to the following placement month without changing L0 time', () => {
    const birth = resolveCanonicalTimeContext({
      localIso: '2023-03-25T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 30,
      longitudeDeg: 120,
      useTrueSolarTime: false,
    });
    expect(birth.lunarDate).toMatchObject({ isLeapMonth: true, lunarMonth: 2, lunarDay: 4 });
    const normalized = adaptIztro(birth, 'male', {
      ...DEFAULT_ZIWEI_PROFILE,
      leapMonthPolicy: 'as_next_month',
    });
    const reference = astro.withOptions({
      type: 'lunar',
      dateStr: '2023-3-4',
      timeIndex: 6,
      gender: 'male',
      fixLeap: false,
      language: 'zh-CN',
      config: { algorithm: 'default', dayDivide: 'current', yearDivide: 'normal' },
    });
    expect(normalized.palaces.map((p) => p.toJSON())).toEqual(
      reference.palaces.map((p) => p.toJSON()),
    );
    expect(normalized.solarDate).toBe('2023-3-25');
    expect(normalized.placementAudit.canonicalUtcMs).toBe(birth.utcEpochMs);
  });
});

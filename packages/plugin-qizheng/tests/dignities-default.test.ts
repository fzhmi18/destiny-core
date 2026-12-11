import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import { buildQizhengChart } from '../src/chart.js';
import { DEFAULT_QIZHENG_PROFILE } from '../src/profile.js';
import { evaluateConfiguredDignities } from '../src/dignities.js';
import { required } from '../src/checked.js';
import type { QizhengStar } from '../src/registries/foundation.registry.js';

it('checks independent palace-verse examples and distinguishes mansion ascent from palace occupancy', () => {
  const c = buildQizhengChart(
    resolveCanonicalTimeContext({
      localIso: '2000-01-01T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 30,
      longitudeDeg: 120,
    }),
    DEFAULT_QIZHENG_PROFILE,
  );
  const fixtures: readonly [QizhengStar, string, number, boolean][] = [
    ['sun', 'rumiao', 10, true],
    ['sun', 'rumiao', 9, false],
    ['moon', 'rumiao', 10, true],
    ['saturn', 'rumiao', 1, true],
    ['mercury', 'wang', 0, true],
    ['jupiter', 'wang', 7, true],
    ['moon', 'wang', 9, true],
    ['ziqi', 'wang', 8, true],
    ['sun', 'xi', 2, true],
    ['venus', 'xi', 5, true],
    ['jupiter', 'xi', 7, true],
    ['saturn', 'le', 0, true],
    ['mars', 'le', 10, true],
    ['moon', 'le', 7, true],
    ['jupiter', 'xian', 0, true],
    ['venus', 'xian', 2, true],
    ['saturn', 'xian', 5, true],
  ];
  for (const [name, state, branch, expected] of fixtures) {
    const star = required(c.stars.find((s) => s.star === name));
    const signIndex = (10 - branch + 12) % 12;
    const result = evaluateConfiguredDignities(c, {
      ...star,
      signIndex,
      longitudeDeg: signIndex * 30 + 1,
    });
    expect(
      result.states.find((s) => s.state === state)?.matched,
      `${name}/${state}/${branch}`,
    ).toBe(expected);
  }
  const sun = required(c.stars.find((s) => s.star === 'sun'));
  const mansion = required(sun.mansion);
  const ascent = (code: string) =>
    evaluateConfiguredDignities(c, {
      ...sun,
      signIndex: 10,
      longitudeDeg: 301,
      mansion: { ...mansion, code },
    }).states.find((s) => s.state === 'shengdian')?.matched;
  expect(ascent('xing')).toBe(true);
  expect(ascent('jiao')).toBe(false);
});

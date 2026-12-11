import { expect, it } from 'vitest';
import { classifyQizhengRelation } from '../src/relationships.js';
import { evaluateQizhengPatterns } from '../src/evaluator.js';
import { buildQizhengChart } from '../src/chart.js';
import { DEFAULT_QIZHENG_PROFILE } from '../src/profile.js';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
it('keeps directed En/Yong/Chou/Nan edges non-exclusive', () => {
  expect(classifyQizhengRelation('water', 'wood').labels).toEqual(['en']);
  expect(classifyQizhengRelation('wood', 'wood').labels).toEqual(['yong']);
  expect(classifyQizhengRelation('metal', 'wood').labels).toEqual(['chou', 'nan']);
  expect(classifyQizhengRelation('earth', 'wood').labels).toEqual(['yong', 'nan']);
});
it('does not fabricate matches for uncollated predicates', () => {
  const c = buildQizhengChart(
    resolveCanonicalTimeContext({
      localIso: '2024-06-15T12:00:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 30,
      longitudeDeg: 120,
    }),
    DEFAULT_QIZHENG_PROFILE,
  );
  const r = evaluateQizhengPatterns(c);
  expect(
    r.audit
      .filter((x) => x.calibrationStatus === 'pending_collation')
      .every((x) => x.matched === null),
  ).toBe(true);
  expect(r.hits.every((x) => x.matched === true)).toBe(true);
});

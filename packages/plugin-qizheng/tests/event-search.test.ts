import { expect, it } from 'vitest';
import { searchAngularContacts } from '../src/event-search.js';
it('isolates a crossing through zero without reporting the opposite 180-degree wrap', () => {
  const roots = searchAngularContacts({
    startUtcMs: 0,
    endUtcMs: 86400000,
    stepDays: 1 / 4,
    toleranceSeconds: 0.1,
    residual: (t) => (360 * t) / 86400000 - 90,
  });
  expect(roots).toHaveLength(1);
  expect(Math.abs((roots[0] as number) - 21600000)).toBeLessThan(100);
});
it('returns no roots for unavailable data and rejects invalid search budgets', () => {
  expect(
    searchAngularContacts({
      startUtcMs: 0,
      endUtcMs: 86400000,
      stepDays: 1,
      toleranceSeconds: 1,
      residual: () => null,
    }),
  ).toEqual([]);
  expect(() =>
    searchAngularContacts({
      startUtcMs: 0,
      endUtcMs: 86400000,
      stepDays: 0,
      toleranceSeconds: 1,
      residual: () => 0,
    }),
  ).toThrow();
});

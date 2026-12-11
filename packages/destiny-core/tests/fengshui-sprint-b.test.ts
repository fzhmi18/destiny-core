import { expect, it } from 'vitest';
import { XUANKONG_PAIR_MATRIX, evaluateXuankongPair } from '../src/systems/fengshui/index.js';

it('evaluates all 81 ordered pairs in all nine observation periods with dynamic meanings', () => {
  expect(XUANKONG_PAIR_MATRIX).toHaveLength(81);
  for (let m = 1; m <= 9; m++)
    for (let w = 1; w <= 9; w++) {
      const meanings = new Set<string>();
      for (let period = 1; period <= 9; period++) {
        const r = evaluateXuankongPair(m, w, period);
        expect(r.clauseKey).toBe(`fengshui:pair.${m}_${w}`);
        expect(r.name).toBeTruthy();
        expect(r.observationPeriod).toBe(period);
        meanings.add(r.meaning);
      }
      expect(meanings.size).toBeGreaterThan(1);
    }
  expect(evaluateXuankongPair(9, 9, 9)).toMatchObject({ polarity: 'favorable' });
  expect(evaluateXuankongPair(9, 9, 1)).toMatchObject({ polarity: 'adverse' });
  expect(evaluateXuankongPair(1, 4, 9)).toMatchObject({ polarity: 'mixed' });
  expect(evaluateXuankongPair(1, 4, 1).mountainTimeliness).toBe('current');
  expect(evaluateXuankongPair(4, 1, 1).waterTimeliness).toBe('current');
  expect(evaluateXuankongPair(1, 4, 1).meaning).not.toBe(evaluateXuankongPair(4, 1, 1).meaning);
  expect(() => evaluateXuankongPair(0, 1, 1)).toThrow();
  expect(() => evaluateXuankongPair(1, 1, 10)).toThrow();
});

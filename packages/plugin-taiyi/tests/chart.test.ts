import { expect, it } from 'vitest';
import { buildTaiyiLayout, computeTaiyiCount, TaiyiRuleProfileSchema } from '../src/index.js';

it('uses the printed first yang bureau independently of epoch arithmetic', () => {
  const chart = buildTaiyiLayout(1, 'yang');
  expect(chart.taiyiPalace).toBe(1);
  expect(chart.wenchang).toBe(11);
  expect(chart.shiji).toBe(10);
  expect(computeTaiyiCount(chart.wenchang, chart.taiyiPalace).total).toBe(7);
  expect(computeTaiyiCount(chart.shiji, chart.taiyiPalace).total).toBe(13);
});
it('records the classical dayi to palace nine example as 1 + 8 + 3 + 4', () => {
  const count = computeTaiyiCount(15, 9);
  expect(count.ledger.map((s) => s.contribution)).toEqual([1, 8, 3, 4]);
  expect(count.total).toBe(16);
});
it('rejects custom epoch without an explicit offset and unknown options', () => {
  expect(() => TaiyiRuleProfileSchema.parse({ epochSystem: 'custom_epoch' })).toThrow();
  expect(() => TaiyiRuleProfileSchema.parse({ hiddenEpoch: 123 })).toThrow();
});

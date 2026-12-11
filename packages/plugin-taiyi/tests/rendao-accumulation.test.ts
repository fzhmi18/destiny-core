import { expect, it } from 'vitest';
import { accumulateRendao } from '../src/rendao-accumulation.js';
it('keeps original Fen and fractional term arithmetic exact without decimal drift', () => {
  // Literal 698 example: ancestor + Wuchen real year + Xiaoman + eight elapsed calendar days.
  const result = accumulateRendao(1688, 10, 8);
  expect(result.ledger.ancestorFen).toBe('133235450');
  expect(result.ledger.yearFen).toBe('18262125');
  expect(result.ledger.termNumerator).toBe('36524250');
  expect(result.ledger.denominator).toBe('240000');
  expect(result.ledger.totalNumerator).toBe('3674386050');
  expect(result.heavenCount).toBe(189);
  expect(result.earthCount).toBe(45);
  expect(result.humanCount).toBe(9);
  expect(result.sourceDisagreement).toBe('printed_698_188_44_8_differs_from_literal_189_45_9');
});
it('retains the source 60-year 314.55-day ancestor increment as an exact remainder', () => {
  const a = accumulateRendao(1684, 1, 0),
    b = accumulateRendao(1744, 1, 0);
  expect(BigInt(b.ledger.totalNumerator) - BigInt(a.ledger.totalNumerator)).toBe(219145500n * 24n);
  expect((219145500n * 24n) % (720n * 240000n)).toBe(3145500n * 24n);
});

import { expect, it } from 'vitest';
import { evaluateTaiyiGeometry } from '../src/evaluator.js';
import type { TaiyiPositions } from '../src/evaluator.js';
const positions: TaiyiPositions = {
  taiyi: { ring: 14, palace: 1 },
  wenchang: { ring: 0, palace: 8 },
  shiji: { ring: 14, palace: 1 },
  hostGeneral: { ring: 10, palace: 7 },
  hostDeputy: { ring: 14, palace: 1 },
  guestGeneral: { ring: 10, palace: 7 },
  guestDeputy: { ring: 6, palace: 9 },
};
it('detects masking, outer palace pressure and host/guest general obstruction with coordinates', () => {
  const hits = evaluateTaiyiGeometry(positions).hits;
  expect(hits.map((h) => h.ruleId)).toContain('yan_guest_taiyi');
  expect(hits.map((h) => h.ruleId)).toContain('po_wenchang_outer_palace');
  expect(hits.map((h) => h.ruleId)).toContain('guan_generals');
  expect(
    hits.find((h) => h.ruleId === 'yan_guest_taiyi')?.evidence.map((e) => e.position.ring),
  ).toEqual([14, 14]);
});
it('never treats two missing coordinates as a geometric hit', () => {
  const missing = Object.fromEntries(
    Object.keys(positions).map((k) => [k, { ring: null, palace: null }]),
  ) as unknown as TaiyiPositions;
  expect(evaluateTaiyiGeometry(missing).hits).toEqual([]);
});
it('requires every participant for the complete imprisonment predicate', () => {
  const all = Object.fromEntries(
    Object.keys(positions).map((k) => [k, { ring: 14, palace: 1 }]),
  ) as unknown as TaiyiPositions;
  expect(evaluateTaiyiGeometry(all).hits.map((h) => h.ruleId)).toContain('qiu_all');
  expect(evaluateTaiyiGeometry(positions).hits.map((h) => h.ruleId)).not.toContain('qiu_all');
});

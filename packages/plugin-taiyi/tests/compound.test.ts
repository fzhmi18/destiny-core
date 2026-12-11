import { expect, it } from 'vitest';
import { buildTaiyiLayout } from '../src/chart.js';
import { computeTaiyiThreeCounts } from '../src/counts.js';
import { buildTaiyiPositions, evaluateTaiyiGeometry } from '../src/evaluator.js';
import { DEFAULT_TAIYI_PROFILE } from '../src/profile.js';
import type { TaiyiPositions } from '../src/evaluator.js';
it('finds the printed second yang bureau clamping the guest eye, with its two flanks', () => {
  const l = buildTaiyiLayout(2, 'yang');
  const g = evaluateTaiyiGeometry(
    buildTaiyiPositions(l, computeTaiyiThreeCounts(l, DEFAULT_TAIYI_PROFILE)),
  );
  expect(g.hits.some((h) => h.family === 'tixie')).toBe(true);
  expect(
    g.hits.filter((h) => h.family === 'tixie').every((h) => h.status === 'structural_candidate'),
  ).toBe(true);
  expect(g.pendingPatterns).toContain('tixie_full_printed_example_semantic_collation');
});
it('requires both Jinjing closure pairs and distinguishes the Rendao four alternative coincidences', () => {
  const p: TaiyiPositions = {
    taiyi: { ring: 14, palace: 1 },
    wenchang: { ring: 0, palace: 8 },
    shiji: { ring: 4, palace: 4 },
    hostGeneral: { ring: 2, palace: 3 },
    hostDeputy: { ring: 10, palace: 7 },
    guestGeneral: { ring: 2, palace: 3 },
    guestDeputy: { ring: 0, palace: 8 },
  };
  expect(evaluateTaiyiGeometry(p).hits.map((h) => h.ruleId)).toContain('siguodu_jinjing');
  const separated = { ...p, guestGeneral: { ring: 8, palace: 2 } };
  expect(evaluateTaiyiGeometry(separated).hits.map((h) => h.ruleId)).not.toContain(
    'siguodu_jinjing',
  );
  expect(evaluateTaiyiGeometry(separated).hits.map((h) => h.ruleId)).toContain('siguodu_rendao');
});

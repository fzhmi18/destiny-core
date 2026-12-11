import { required } from '../../destiny-core/src/primitives/checked.js';
import { expect, it } from 'vitest';
import { buildTaiyiLayout } from '../src/chart.js';
import { computeTaiyiThreeCounts } from '../src/counts.js';
import {
  evaluateTaiyiGeometry,
  buildTaiyiPositions,
  evaluateTaiyiStrategy,
} from '../src/evaluator.js';
import { DEFAULT_TAIYI_PROFILE } from '../src/profile.js';

it('returns structured host, guest, equal and obstruction outcomes with count evidence', () => {
  const layout = buildTaiyiLayout(1, 'yang');
  const counts = computeTaiyiThreeCounts(layout, DEFAULT_TAIYI_PROFILE);
  const geometry = { ...evaluateTaiyiGeometry(buildTaiyiPositions(layout, counts)), hits: [] };
  expect(evaluateTaiyiStrategy(counts, geometry).classicalAdvantage).toMatchObject({
    outcome: 'guest',
    countEvidence: { host: 7, guest: 13 },
  });
  const reverse = { ...counts, host: counts.guest, guest: counts.host };
  expect(evaluateTaiyiStrategy(reverse, geometry).classicalAdvantage.outcome).toBe('host');
  expect(
    evaluateTaiyiStrategy({ ...counts, host: counts.guest }, geometry).classicalAdvantage.outcome,
  ).toBe('equal');
  const obstructed = {
    ...geometry,
    hits: [{ ...required(geometry.audit[0]), family: 'qiu', ruleId: 'qiu_all', matched: true }],
  };
  expect(evaluateTaiyiStrategy(counts, obstructed).classicalAdvantage).toMatchObject({
    outcome: 'unresolved',
    operationalState: 'stalemate',
    adjudication: 'requires_specific_rescue_and_winner_rules',
    reasons: expect.arrayContaining(['qiu:confinement']),
  });
});

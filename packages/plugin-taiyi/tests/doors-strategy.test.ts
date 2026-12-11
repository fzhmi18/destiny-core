import { expect, it } from 'vitest';
import { buildTaiyiHourlyDoors, arrangeTaiyiDoorPlate } from '../src/doors.js';
import { buildTaiyiLayout } from '../src/chart.js';
import { computeTaiyiThreeCounts, classifyTaiyiPalaceHarmony } from '../src/counts.js';
import { DEFAULT_TAIYI_PROFILE } from '../src/profile.js';
import { taiyiStrategicState, transitionTaiyiStrategy } from '../src/strategy.js';
it('follows the original 30-hour four-door sequences and places doors around each general', () => {
  const c = computeTaiyiThreeCounts(buildTaiyiLayout(1, 'yang'), DEFAULT_TAIYI_PROFILE);
  expect([1, 31, 61, 91, 121].map((h) => buildTaiyiHourlyDoors(h, 'yang', 1, c).duty)).toEqual([
    'kai',
    'sheng',
    'jing_fright',
    'xiu',
    'kai',
  ]);
  expect([1, 31, 61, 91].map((h) => buildTaiyiHourlyDoors(h, 'yin', 9, c).duty)).toEqual([
    'du',
    'si',
    'shang',
    'jing',
  ]);
  expect(buildTaiyiHourlyDoors(1, 'yang', 1, c).plates.host?.placements).toHaveLength(8);
  expect(arrangeTaiyiDoorPlate(5, 'kai').available).toBe(false);
});
it('preserves simultaneous geometry states and evidence across an actual state transition', () => {
  const before = taiyiStrategicState([
    { family: 'qiu', ruleId: 'qiu_all' },
    { family: 'po', ruleId: 'po_host' },
  ]);
  const next = taiyiStrategicState([{ family: 'po', ruleId: 'po_host' }]);
  expect(before.primary).toBe('confined');
  expect(transitionTaiyiStrategy(before, next)).toMatchObject({
    from: 'confined',
    to: 'pressured',
    entered: [],
    exited: ['confined'],
  });
});
it('keeps eye-position and Taiyi-palace harmony as two auditable relations', () => {
  expect(classifyTaiyiPalaceHarmony(11, 1, 7)).toMatchObject({
    eyeCountRelation: 'harmonious',
    taiyiCountRelation: 'harmonious',
  });
  expect(classifyTaiyiPalaceHarmony(12, 3, 6)).toMatchObject({
    eyeCountRelation: 'harmonious',
    taiyiCountRelation: 'harmonious',
  });
});

import { expect, it } from 'vitest';
import { buildTaiyiLifeStructure } from '../src/life.js';
it('reproduces the printed Chen year Si month Xinwei day Yin hour male life/body example', () => {
  const result = buildTaiyiLifeStructure(
    { yearBranch: 4, monthBranch: 5, dayBranch: 7, dayStem: 7, hourBranch: 2 },
    'male',
  );
  expect(result.lifeBranch).toBe(7);
  expect(result.bodyBranch).toBe(4);
  expect(result.skyAtGround[2]).toBe(5);
  expect(result.humanPalaces).toHaveLength(12);
  expect(result.yangjiu[0]).toMatchObject({ branch: 8, firstNominalAge: 1, lastNominalAge: 1 });
  expect(result.yangjiu[1]).toMatchObject({ branch: 9, firstNominalAge: 2, lastNominalAge: 11 });
});

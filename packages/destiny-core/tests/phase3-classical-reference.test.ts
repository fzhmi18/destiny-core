import { expect, it } from 'vitest';
import source from './fixtures/liuyao-classical-186.json';
import { evaluateLiuyao, liuyaoNajia } from '../src/systems/liuyao/index.js';
const relatives: Record<string, string> = {
  父母: 'parents',
  兄弟: 'siblings',
  子孙: 'children',
  妻财: 'wealth',
  官鬼: 'official',
};
it.each(source.cases)('classical printed plate $section / $sourceContext', (fixture) => {
  const c = evaluateLiuyao({
    cast: { method: 'coins', lines: fixture.values },
    monthBranch: fixture.monthBranch,
    dayGanzhi: fixture.dayGanzhi,
    questionDomain: 'general_inquiry',
  });
  expect(c.original.mask6).toBe(fixture.mask);
  expect(c.changed.mask6).toBe(fixture.changedMask);
  expect(c.lines.map((l) => l.branch)).toEqual(fixture.branches);
  expect(c.lines.map((l) => l.relative)).toEqual(fixture.relatives.map((r) => relatives[r]));
  if (fixture.shi.length) expect(c.original.shiLine).toBe(fixture.shi[0]);
  if (fixture.ying.length) expect(c.original.yingLine).toBe(fixture.ying[0]);
  if (fixture.changedBranches)
    expect(liuyaoNajia(c.changed.mask6).map((l) => l.branch)).toEqual(fixture.changedBranches);
});

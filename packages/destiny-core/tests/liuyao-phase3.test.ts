import { describe, expect, it } from 'vitest';
import { castHexagram, evaluateLiuyao, liuyaoNajia } from '../src/systems/liuyao/index.js';
import { createSeededRng } from '../src/kernel/index.js';

describe('Phase 3 Liuyao permissions', () => {
  it('reproduces the Kun to Jin positional-return example in chapter 15', () => {
    const chart = evaluateLiuyao({
      cast: { method: 'coins', lines: [8, 8, 8, 6, 8, 6] },
      monthBranch: 0,
      dayGanzhi: 3,
      questionDomain: 'general_inquiry',
    });
    expect(chart.original.mask6).toBe(0);
    expect(chart.changed.mask6).toBe(40);
    expect(chart.lines.map((l) => l.branch)).toEqual([7, 5, 3, 1, 11, 9]);
    expect(chart.effects).toContainEqual(
      expect.objectContaining({ tier: 3, source: 'changed:6', target: 'line:6', kind: 'controls' }),
    );
    expect(chart.effects).toContainEqual(
      expect.objectContaining({ tier: 2, source: 'line:4', target: 'line:6', kind: 'generates' }),
    );
    expect(
      chart.effects
        .filter((e) => e.tier === 3)
        .every((e) => e.source.split(':')[1] === e.target.split(':')[1]),
    ).toBe(true);
    expect(chart.effects.some((e) => e.tier === 2 && e.target.startsWith('changed:'))).toBe(false);
  });
  it('replays unbiased three-coin casts', () => {
    expect(castHexagram({ method: 'rng' }, createSeededRng('coins'))).toEqual(
      castHexagram({ method: 'rng' }, createSeededRng('coins')),
    );
    expect(() => castHexagram({ method: 'coins', lines: [6, 7] })).toThrow();
  });
  it('assigns all 64 hexagrams exactly six Najia lines', () => {
    for (let m = 0; m < 64; m++) expect(liuyaoNajia(m)).toHaveLength(6);
  });
  it('uses the seasonal controller as Si and the controlled season as Qiu', () => {
    const c = evaluateLiuyao({
      cast: { method: 'coins', lines: [8, 8, 8, 8, 8, 8] },
      monthBranch: 2,
      dayGanzhi: 0,
      questionDomain: 'general_inquiry',
    });
    // Spring wood controls earth: earth is Si; metal controls wood: metal is Qiu.
    expect(c.lines.find((l) => l.element === 'earth')?.external.strength).toBe('si');
    expect(c.lines.find((l) => l.element === 'metal')?.external.strength).toBe('qiu');
  });
  it('preserves a moving month-broken officer as conditional instead of deleting its capability', () => {
    // Zengshan Buyi, chapter 27: Hai month Ji-Chou day, Dui changing to Song.
    const c = evaluateLiuyao({
      cast: { method: 'coins', lines: [9, 7, 8, 7, 7, 6] },
      monthBranch: 11,
      dayGanzhi: 25,
      questionDomain: 'career_official',
    });
    expect(c.lines[0]?.external.monthBroken).toBe(true);
    expect(
      c.effects
        .filter((e) => e.tier === 2 && e.source === 'line:1')
        .every((e) => e.state === 'CONDITIONAL'),
    ).toBe(true);
  });
  it.each([
    { month: 2, day: 0, line: 6 },
    { month: 5, day: 11, line: 5 },
    { month: 8, day: 40, line: 2 },
    { month: 11, day: 20, line: 4 },
  ])('applies the chapter 26 seasonal true-void rule $month/$day', ({ month, day, line }) => {
    const c = evaluateLiuyao({
      cast: { method: 'coins', lines: [7, 7, 7, 7, 7, 7] },
      monthBranch: month,
      dayGanzhi: day,
      questionDomain: 'general_inquiry',
    });
    expect(c.lines[line - 1]?.external.voidState).toBe('true_void');
  });
});

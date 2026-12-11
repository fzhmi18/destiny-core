import { required } from '../src/primitives/checked.js';
import { expect, it } from 'vitest';
import { createSeededRng } from '../src/kernel/index.js';
import { evaluateMeihua } from '../src/systems/meihua/index.js';
import { drawCards } from '../src/systems/cards/index.js';
it('keeps Meihua body fixed as the original nonmoving trigram', () => {
  const c = evaluateMeihua({
    cast: { method: 'numbers', upper: 1, lower: 8, moving: 1 },
    monthBranch: 2,
  });
  expect(c.body.code).toBe('qian');
  expect(c.use.code).toBe('kun');
  expect(c.stages.map((s) => s.stage)).toEqual(['initial', 'middle', 'final']);
  expect(c.bodyPosition).toBe('upper');
});
it('replays every spread without duplicate cards and confines associations to topology', () => {
  for (const spread of [
    'timeline',
    'celtic_cross',
    'choice',
    'relationship_mirror',
    'lenormand_3',
    'lenormand_5',
    'lenormand_9',
    'grand_tableau',
  ] as const) {
    const c = drawCards({ spread }, createSeededRng('replay'));
    expect(c).toEqual(drawCards({ spread }, createSeededRng('replay')));
    expect(new Set(c.cards.map((c) => c.cardId)).size).toBe(c.cards.length);
    expect(c.links.every((l) => l.source >= 0 && l.target < c.cards.length)).toBe(true);
    expect(Object.values(c.elementCounts).reduce((a, b) => a + b, 0)).toBe(c.cards.length);
  }
});
it('has a 36-card grand tableau, no Lenormand reversals and symmetric knight links', () => {
  const c = drawCards({ spread: 'grand_tableau' }, createSeededRng('table'));
  expect(c.cards).toHaveLength(36);
  expect(c.cards.some((c) => c.reversed)).toBe(false);
  for (const l of c.links.filter((l) => l.kind === 'knight')) {
    const a = required(c.cards[l.source]),
      b = required(c.cards[l.target]);
    expect([Math.abs(a.row - b.row), Math.abs(a.column - b.column)].sort()).toEqual([1, 2]);
  }
});

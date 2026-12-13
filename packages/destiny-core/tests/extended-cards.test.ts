import { expect, it } from 'vitest';
import {
  drawTarot,
  drawLenormand,
  drawJiaziOracle,
  drawRunes,
  TAROT_SPREAD_ROLES,
  LENORMAND_SPREAD_ROLES,
  RUNES_DECK,
} from '../src/systems/cards/index.js';

const tarotCounts = {
  single: 1,
  three: 3,
  love: 5,
  career: 6,
  decision: 6,
  celtic: 10,
  chakra: 7,
  year: 12,
  mindBodySpirit: 3,
  horseshoe: 7,
  holyTriangle: 3,
  universal: 5,
  fourElements: 5,
  hexagram: 7,
  relationship: 6,
  wealth: 5,
  problemSolving: 5,
  twelveHouses: 12,
} as const;
it.each(Object.entries(tarotCounts))(
  'tarot %s has its exact contract and replays',
  (spread, count) => {
    const input = { spread: spread as keyof typeof tarotCounts, seed: 'cards' };
    const result = drawTarot(input);
    expect(result.cards).toHaveLength(count);
    expect(result.cards.map((c) => c.role)).toEqual(TAROT_SPREAD_ROLES[input.spread]);
    expect(result.samplingRecords).toHaveLength(count * 2);
    expect(new Set(result.cards.map((c) => c.id)).size).toBe(count);
    expect(drawTarot({ ...input, samples: result.samplingRecords.map((r) => r.value) })).toEqual(
      result,
    );
    expect(
      drawTarot({
        spread: input.spread,
        manualCards: result.cards.map((c) => ({ id: c.id, reversed: c.reversed })),
      }).cards,
    ).toEqual(result.cards);
  },
);
const lenormandCounts = {
  single: 1,
  three: 3,
  five: 5,
  relationship: 5,
  decision: 6,
  nine: 9,
} as const;
it.each(Object.entries(lenormandCounts))(
  'lenormand %s preserves semantics and IDs',
  (spread, count) => {
    const key = spread as keyof typeof lenormandCounts;
    const result = drawLenormand({ spread: key, samples: Array.from({ length: count }, () => 0) });
    expect(result.cards.map((c) => c.id)).toEqual(Array.from({ length: count }, (_, i) => i + 1));
    expect(result.cards.map((c) => c.role)).toEqual(LENORMAND_SPREAD_ROLES[key]);
    expect(
      drawLenormand({ spread: key, manualCardIds: result.cards.map((c) => c.id) }).cards,
    ).toEqual(result.cards);
  },
);
it('consumes direction even when reversals are disabled', () => {
  const result = drawTarot({
    spread: 'three',
    allowReversed: false,
    samples: [0, 0.9, 0, 0.9, 0, 0.9],
  });
  expect(result.cards.every((c) => !c.reversed)).toBe(true);
  expect(result.samplingRecords).toHaveLength(6);
});
it('oracle draws without replacement and uses stable sexagenary IDs', () => {
  const result = drawJiaziOracle({ spread: 'three', samples: [0.999, 0.999, 0.999] });
  expect(result.cards.map((c) => c.id)).toEqual([60, 59, 58]);
  expect(drawJiaziOracle({ spread: 'three', manualCardIds: [60, 59, 58] }).cards).toEqual(
    result.cards,
  );
});
it.each(RUNES_DECK)('rune $cardId reversal profile is enforced', ({ id, reversible }) => {
  const result = drawRunes({ spread: 'single', samples: [(id - 0.5) / 24, 0.9] });
  expect(result.cards[0]?.id).toBe(id);
  expect(result.cards[0]?.reversed).toBe(reversible);
  const manual = () => drawRunes({ spread: 'single', manualCards: [{ id, reversed: true }] });
  if (reversible) expect(manual().cards[0]?.reversed).toBe(true);
  else expect(manual).toThrowError(expect.objectContaining({ code: 'ERR_CARD_REVERSAL' }));
});
it.each([
  [
    () => drawTarot({ spread: 'three', manualCards: [{ id: 1, reversed: false }] }),
    'ERR_CARD_COUNT',
  ],
  [() => drawLenormand({ spread: 'three', manualCardIds: [1, 1, 2] }), 'ERR_DUPLICATE_CARD'],
  [() => drawJiaziOracle({ spread: 'single', manualCardIds: [61] }), 'ERR_CARD_ID'],
  [() => drawLenormand({ spread: 'single', samples: [] }), 'ERR_SAMPLE_COUNT'],
  [
    () =>
      drawTarot({
        spread: 'single',
        allowReversed: false,
        manualCards: [{ id: 1, reversed: true }],
      }),
    'ERR_CARD_REVERSAL',
  ],
  [
    () => drawLenormand({ spread: 'single', manualCardIds: [1], samples: [0] }),
    'ERR_INVALID_ARGUMENT',
  ],
  [() => drawLenormand({ spread: 'single', samples: [1] }), 'ERR_INVALID_SAMPLE'],
  [() => drawRunes({ spread: 'single' }), 'ERR_INVALID_ARGUMENT'],
] as const)('structured card validation %#', (run, code) => {
  expect(run).toThrowError(expect.objectContaining({ code }));
});

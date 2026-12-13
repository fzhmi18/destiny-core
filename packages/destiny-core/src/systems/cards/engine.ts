import { DestinyValidationError } from '../../types/errors.js';
import { required } from '../../primitives/checked.js';
import type { SeededRng } from '../../kernel/index.js';
export type CardSpread =
  | 'timeline'
  | 'celtic_cross'
  | 'choice'
  | 'relationship_mirror'
  | 'lenormand_3'
  | 'lenormand_5'
  | 'lenormand_9'
  | 'grand_tableau';
export interface CardsInput {
  readonly spread: CardSpread;
  readonly reversals?: boolean;
}
export type CardElement = 'fire' | 'water' | 'air' | 'earth' | 'unassigned';
const MAJORS = [
  'fool',
  'magician',
  'high_priestess',
  'empress',
  'emperor',
  'hierophant',
  'lovers',
  'chariot',
  'strength',
  'hermit',
  'wheel',
  'justice',
  'hanged_man',
  'death',
  'temperance',
  'devil',
  'tower',
  'star',
  'moon',
  'sun',
  'judgement',
  'world',
];
const SUITS = ['wands', 'cups', 'swords', 'pentacles'] as const;
const SUIT_ELEMENT: Record<string, CardElement> = {
  wands: 'fire',
  cups: 'water',
  swords: 'air',
  pentacles: 'earth',
};
export const TAROT_DECK = [
  ...MAJORS.map((id, index) => ({
    cardId: `tarot:major:${id}`,
    index,
    element: 'unassigned' as CardElement,
  })),
  ...SUITS.flatMap((suit, s) =>
    Array.from({ length: 14 }, (_, r) => ({
      cardId: `tarot:${suit}:${r + 1}`,
      index: 22 + s * 14 + r,
      element: required(SUIT_ELEMENT[suit]),
    })),
  ),
];
const LENORMAND_IDS = [
  'rider',
  'clover',
  'ship',
  'house',
  'tree',
  'clouds',
  'snake',
  'coffin',
  'bouquet',
  'scythe',
  'whip',
  'birds',
  'child',
  'fox',
  'bear',
  'stars',
  'stork',
  'dog',
  'tower',
  'garden',
  'mountain',
  'crossroads',
  'mice',
  'heart',
  'ring',
  'book',
  'letter',
  'man',
  'woman',
  'lily',
  'sun',
  'moon',
  'key',
  'fish',
  'anchor',
  'cross',
];
export const LENORMAND_DECK = LENORMAND_IDS.map((id, index) => ({
  cardId: `lenormand:${id}`,
  index,
  element: 'unassigned' as CardElement,
}));
const ROLES: Record<CardSpread, readonly string[]> = {
  timeline: ['past', 'present', 'future'],
  celtic_cross: [
    'present',
    'crossing',
    'foundation',
    'past',
    'crown',
    'future',
    'self',
    'environment',
    'hopes_fears',
    'outcome',
  ],
  choice: [
    'situation',
    'option_a_present',
    'option_a_development',
    'option_a_outcome',
    'option_b_present',
    'option_b_development',
    'option_b_outcome',
  ],
  relationship_mirror: [
    'self_thought',
    'self_feeling',
    'self_action',
    'other_thought',
    'other_feeling',
    'other_action',
    'relationship',
  ],
  lenormand_3: ['past', 'present', 'future'],
  lenormand_5: ['context', 'cause', 'focus', 'development', 'outcome'],
  lenormand_9: Array.from({ length: 9 }, (_, i) => `position_${i + 1}`),
  grand_tableau: Array.from({ length: 36 }, (_, i) => `house_${i + 1}`),
};
export interface CardLink {
  source: number;
  target: number;
  kind: 'flow' | 'crosses' | 'mirror' | 'knight' | 'row' | 'column' | 'diagonal';
}
export function drawCards(input: CardsInput, rng: SeededRng) {
  if (!Object.hasOwn(ROLES, input.spread))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown spread.');
  const lenormand = input.spread.startsWith('lenormand') || input.spread === 'grand_tableau';
  const deck = lenormand ? LENORMAND_DECK : TAROT_DECK;
  const roles = ROLES[input.spread],
    shuffled = rng.shuffle(deck);
  const width =
    input.spread === 'grand_tableau' ? 9 : input.spread === 'lenormand_9' ? 3 : roles.length;
  const cards = shuffled.slice(0, roles.length).map((c, i) => ({
    ...c,
    position: i,
    role: required(roles[i]),
    row: Math.floor(i / width),
    column: i % width,
    reversed: !lenormand && (input.reversals ?? true) ? rng.nextInt(0, 1) === 1 : false,
  }));
  const elementCounts: Record<CardElement, number> = {
    fire: 0,
    water: 0,
    air: 0,
    earth: 0,
    unassigned: 0,
  };
  for (const c of cards) elementCounts[c.element]++;
  const links = spreadLinks(input.spread, cards, width);
  return {
    spread: input.spread,
    deck: lenormand ? 'lenormand_36' : 'tarot_78',
    seedFingerprint: rng.seedFingerprint,
    cards,
    links,
    elementCounts,
    elementProfile: 'minor_suits_only',
    layout:
      input.spread === 'grand_tableau' ? '9x4' : `${width}x${Math.ceil(cards.length / width)}`,
    confidence: 'heuristic' as const,
  };
}

interface GridPosition {
  row: number;
  column: number;
}
function gridLinks(cards: readonly GridPosition[], width: number): CardLink[] {
  const links: CardLink[] = [];
  for (let i = 0; i < cards.length; i++)
    for (let j = i + 1; j < cards.length; j++) {
      const a = required(cards[i]),
        b = required(cards[j]);
      const dr = Math.abs(a.row - b.row),
        dc = Math.abs(a.column - b.column);
      const rules: readonly [CardLink['kind'], boolean][] = [
        ['row', dr === 0 && dc === 1],
        ['column', dc === 0 && dr === 1],
        ['diagonal', dr === 1 && dc === 1],
        ['knight', dr * dc === 2 && dr + dc === 3],
        ['mirror', a.row === b.row && a.column + b.column === width - 1],
        ['mirror', a.column === b.column && a.row + b.row === cards.length / width - 1],
      ];
      links.push(
        ...rules.filter(([, matches]) => matches).map(([kind]) => ({ source: i, target: j, kind })),
      );
    }
  return links;
}
function flow(path: readonly number[]): CardLink[] {
  return path.slice(1).map((target, i) => ({ source: required(path[i]), target, kind: 'flow' }));
}
function spreadLinks(
  spread: CardSpread,
  cards: readonly GridPosition[],
  width: number,
): CardLink[] {
  switch (spread) {
    case 'choice':
      return [...flow([0, 1, 2, 3]), ...flow([0, 4, 5, 6])];
    case 'relationship_mirror':
      return [
        ...Array.from({ length: 3 }, (_, i) => ({
          source: i,
          target: i + 3,
          kind: 'mirror' as const,
        })),
        ...Array.from({ length: 6 }, (_, i) => ({ source: i, target: 6, kind: 'flow' as const })),
      ];
    case 'celtic_cross':
      return [
        { source: 1, target: 0, kind: 'crosses' },
        ...Array.from({ length: 8 }, (_, i) => ({
          source: i + 2,
          target: 0,
          kind: 'flow' as const,
        })),
      ];
    case 'grand_tableau':
    case 'lenormand_9':
      return gridLinks(cards, width);
    default:
      return [
        ...flow(cards.map((_, i) => i)),
        ...Array.from({ length: Math.floor(cards.length / 2) }, (_, i) => ({
          source: i,
          target: cards.length - 1 - i,
          kind: 'mirror' as const,
        })),
      ];
  }
}

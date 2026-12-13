import { required } from '../../primitives/checked.js';
import { createDrawRng } from '../../kernel/replay-rng.js';
import { DestinyValidationError } from '../../types/errors.js';
import type { ClauseKey } from '../../types/index.js';
import { TAROT_DECK, LENORMAND_DECK } from './engine.js';
import { TAROT_SPREAD_ROLES, LENORMAND_SPREAD_ROLES, semanticLinks } from './spreads.js';
import type { TarotSpread, LenormandSpread } from './spreads.js';

export interface ManualCard {
  readonly id: number;
  readonly reversed: boolean;
}
export interface CardDrawOptions {
  readonly seed?: string;
  readonly samples?: readonly number[];
  readonly question?: string;
}
export interface TarotInput extends CardDrawOptions {
  readonly spread: TarotSpread;
  readonly allowReversed?: boolean;
  readonly manualCards?: readonly ManualCard[];
}
export interface LenormandInput extends CardDrawOptions {
  readonly spread: LenormandSpread;
  readonly manualCardIds?: readonly number[];
}
export interface OracleInput extends CardDrawOptions {
  readonly spread: 'single' | 'three';
  readonly manualCardIds?: readonly number[];
}
export interface RunesInput extends OracleInput {
  readonly allowReversed?: boolean;
  readonly manualCards?: readonly ManualCard[];
}
export const RUNE_IDS = [
  'fehu',
  'uruz',
  'thurisaz',
  'ansuz',
  'raidho',
  'kenaz',
  'gebo',
  'wunjo',
  'hagalaz',
  'nauthiz',
  'isa',
  'jera',
  'eihwaz',
  'perthro',
  'algiz',
  'sowilo',
  'tiwaz',
  'berkano',
  'ehwaz',
  'mannaz',
  'laguz',
  'ingwaz',
  'dagaz',
  'othala',
] as const;
const NON_REVERSIBLE_RUNES = new Set([7, 9, 11, 12, 13, 16, 22, 23]);
export const RUNES_DECK = RUNE_IDS.map((name, i) => ({
  id: i + 1,
  cardId: `runes:${name}`,
  reversible: !NON_REVERSIBLE_RUNES.has(i + 1),
}));
export const JIAZI_ORACLE_DECK = Array.from({ length: 60 }, (_, i) => ({
  id: i + 1,
  cardId: `jiazi_oracle:${String(i + 1).padStart(2, '0')}`,
  stemIndex: i % 10,
  branchIndex: i % 12,
}));

interface DrawSpec extends CardDrawOptions {
  readonly deck: 'tarot' | 'lenormand' | 'jiazi_oracle' | 'runes';
  readonly spread: string;
  readonly roles: readonly string[];
  readonly cardIds: readonly string[];
  readonly manual?: readonly ManualCard[] | undefined;
  readonly directionSamples: boolean;
  readonly allowReversed: boolean;
}
function validateManual(spec: DrawSpec): void {
  const manual = spec.manual;
  if (manual === undefined) return;
  if (spec.samples !== undefined)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Manual and samples are exclusive.');
  if (manual.length !== spec.roles.length)
    throw new DestinyValidationError('ERR_CARD_COUNT', 'Manual count must match spread.');
  for (const card of manual) {
    if (!Number.isInteger(card.id) || card.id < 1 || card.id > spec.cardIds.length) {
      throw new DestinyValidationError('ERR_CARD_ID', 'Card ID outside deck.');
    }
    if (typeof card.reversed !== 'boolean' || (card.reversed && !canReverse(spec, card.id))) {
      throw new DestinyValidationError('ERR_CARD_REVERSAL', 'Card reversal is not allowed.');
    }
  }
  if (new Set(manual.map((c) => c.id)).size !== manual.length) {
    throw new DestinyValidationError('ERR_DUPLICATE_CARD', 'Manual cards must be unique.');
  }
}
function canReverse(spec: DrawSpec, id: number): boolean {
  return spec.allowReversed && (spec.deck !== 'runes' || !NON_REVERSIBLE_RUNES.has(id));
}
function draw(spec: DrawSpec) {
  if (!spec.roles) throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown spread.');
  validateManual(spec);
  const expected = spec.roles.length * (spec.directionSamples ? 2 : 1);
  if (spec.samples !== undefined && spec.samples.length !== expected) {
    throw new DestinyValidationError('ERR_SAMPLE_COUNT', `Expected ${expected} samples.`);
  }
  const rng = spec.manual === undefined ? createDrawRng(spec) : undefined;
  const remaining = spec.cardIds.map((_, i) => i + 1);
  const cards = spec.roles.map((role, position) => {
    const manual = spec.manual?.[position];
    const id =
      manual?.id ??
      required(remaining.splice(required(rng).nextInt(0, remaining.length - 1), 1)[0]);
    const directionSample = spec.directionSamples && !manual ? required(rng).nextFloat() : 0;
    const reversed = manual?.reversed ?? (canReverse(spec, id) && directionSample >= 0.5);
    return {
      id,
      cardId: required(spec.cardIds[id - 1]),
      position,
      role,
      row: spec.spread === 'nine' ? Math.floor(position / 3) : 0,
      column: spec.spread === 'nine' ? position % 3 : position,
      reversed,
      direction: reversed ? ('reversed' as const) : ('upright' as const),
      clauseKey: `cards:${spec.deck}.card.${id}` as ClauseKey,
    };
  });
  const links = semanticLinks(spec.spread, cards.length);
  return {
    deck: spec.deck,
    spread: spec.spread,
    cards,
    links,
    combinations: links.map((link) => ({
      positions: [link.source, link.target],
      kind: link.kind,
      clauseKey: 'cards:extended.topology' as const,
    })),
    samplingRecords: rng?.records ?? [],
    ruleVersion: 'cards.semantic.v1',
    clauseKeys: [
      `cards:${spec.deck}.spread.${spec.spread}` as ClauseKey,
      'cards:extended.sampling' as const,
    ],
    boundaryAlerts: [],
    observabilityLimitations: [
      {
        code: 'SYMBOLIC_INTERPRETATION_ONLY',
        severity: 'info' as const,
        clauseKey: 'cards:extended.topology' as const,
      },
    ],
  };
}
export function drawTarot(input: TarotInput) {
  return draw({
    ...input,
    deck: 'tarot',
    roles: ownRoles(TAROT_SPREAD_ROLES, input.spread),
    cardIds: TAROT_DECK.map((c) => c.cardId),
    manual: input.manualCards,
    directionSamples: true,
    allowReversed: input.allowReversed ?? true,
  });
}
export function drawLenormand(input: LenormandInput) {
  return draw({
    ...input,
    deck: 'lenormand',
    roles: ownRoles(LENORMAND_SPREAD_ROLES, input.spread),
    cardIds: LENORMAND_DECK.map((c) => c.cardId),
    manual: manualIds(input.manualCardIds),
    directionSamples: false,
    allowReversed: false,
  });
}
export function drawJiaziOracle(input: OracleInput) {
  return draw({
    ...input,
    deck: 'jiazi_oracle',
    roles: oracleRoles(input.spread),
    cardIds: JIAZI_ORACLE_DECK.map((c) => c.cardId),
    manual: manualIds(input.manualCardIds),
    directionSamples: false,
    allowReversed: false,
  });
}
export function drawRunes(input: RunesInput) {
  if (input.manualCards !== undefined && input.manualCardIds !== undefined) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Use one manual representation.');
  }
  return draw({
    ...input,
    deck: 'runes',
    roles: oracleRoles(input.spread),
    cardIds: RUNES_DECK.map((c) => c.cardId),
    manual: input.manualCards ?? manualIds(input.manualCardIds),
    directionSamples: true,
    allowReversed: input.allowReversed ?? true,
  });
}
function manualIds(ids?: readonly number[]): readonly ManualCard[] | undefined {
  return ids?.map((id) => ({ id, reversed: false }));
}
function oracleRoles(spread: OracleInput['spread']): readonly string[] {
  return ownRoles({ single: ['focus'], three: ['past', 'present', 'future'] }, spread);
}
function ownRoles(
  table: Readonly<Record<string, readonly string[]>>,
  spread: string,
): readonly string[] {
  if (!Object.hasOwn(table, spread))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown spread.');
  return required(table[spread]);
}

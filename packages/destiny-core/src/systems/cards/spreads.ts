/** Original semantic layouts, v1. Positions and link endpoints are zero based. */
export const TAROT_SPREAD_ROLES = {
  single: ['focus'],
  three: ['past', 'present', 'future'],
  love: ['self', 'other', 'bond', 'challenge', 'potential'],
  career: ['current', 'strength', 'obstacle', 'resource', 'action', 'outcome'],
  decision: ['option_a', 'a_benefit', 'a_cost', 'option_b', 'b_benefit', 'b_cost'],
  celtic: [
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
  chakra: ['root', 'sacral', 'solar_plexus', 'heart', 'throat', 'third_eye', 'crown'],
  year: Array.from({ length: 12 }, (_, i) => `month_${i + 1}`),
  mindBodySpirit: ['mind', 'body', 'spirit'],
  horseshoe: ['past', 'present', 'hidden', 'obstacle', 'environment', 'advice', 'outcome'],
  holyTriangle: ['cause', 'process', 'result'],
  universal: ['present', 'past_influence', 'future_influence', 'advice', 'outcome'],
  fourElements: ['fire', 'water', 'air', 'earth', 'integration'],
  hexagram: ['self', 'other', 'past', 'future', 'obstacle', 'support', 'center'],
  relationship: [
    'self_thought',
    'self_feeling',
    'self_action',
    'other_thought',
    'other_feeling',
    'other_action',
  ],
  wealth: ['resources', 'income', 'expense', 'opportunity', 'action'],
  problemSolving: ['problem', 'cause', 'obstacle', 'solution', 'next_step'],
  twelveHouses: Array.from({ length: 12 }, (_, i) => `house_${i + 1}`),
} as const;
export const LENORMAND_SPREAD_ROLES = {
  single: ['focus'],
  three: ['past', 'present', 'future'],
  five: ['context', 'cause', 'focus', 'development', 'outcome'],
  relationship: ['self', 'other', 'connection', 'challenge', 'potential'],
  decision: ['option_a', 'a_path', 'a_outcome', 'option_b', 'b_path', 'b_outcome'],
  nine: [
    'past_context',
    'present_context',
    'future_context',
    'past',
    'focus',
    'future',
    'past_basis',
    'present_basis',
    'future_basis',
  ],
} as const;
export type TarotSpread = keyof typeof TAROT_SPREAD_ROLES;
export type LenormandSpread = keyof typeof LENORMAND_SPREAD_ROLES;
export const tarotSpreadCounts = Object.fromEntries(
  Object.entries(TAROT_SPREAD_ROLES).map(([key, roles]) => [key, roles.length]),
) as Record<TarotSpread, number>;
export const lenormandSpreadCounts = Object.fromEntries(
  Object.entries(LENORMAND_SPREAD_ROLES).map(([key, roles]) => [key, roles.length]),
) as Record<LenormandSpread, number>;

export interface SpreadLink {
  readonly source: number;
  readonly target: number;
  readonly kind: 'flow' | 'crosses' | 'mirror' | 'row' | 'column';
}
export function semanticLinks(spread: string, count: number): SpreadLink[] {
  if (spread === 'decision') return [...path([0, 1, 2]), ...path([3, 4, 5])];
  if (spread === 'celtic')
    return [{ source: 1, target: 0, kind: 'crosses' }, ...path([2, 3, 0, 4, 5, 6, 7, 8, 9])];
  if (spread === 'relationship' && count === 6)
    return [0, 1, 2].map((source) => ({ source, target: source + 3, kind: 'mirror' }));
  if (spread === 'nine') return gridLinks();
  return path(Array.from({ length: count }, (_, i) => i));
}
function path(positions: readonly number[]): SpreadLink[] {
  return positions
    .slice(1)
    .map((target, i) => ({ source: positions[i] as number, target, kind: 'flow' }));
}
function gridLinks(): SpreadLink[] {
  return Array.from({ length: 9 }, (_, i) => [
    ...(i % 3 < 2 ? [{ source: i, target: i + 1, kind: 'row' as const }] : []),
    ...(i < 6 ? [{ source: i, target: i + 3, kind: 'column' as const }] : []),
  ]).flat();
}

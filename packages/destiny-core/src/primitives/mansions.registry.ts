export type CardinalPalaceGroup = 'east_azure' | 'north_tortoise' | 'west_tiger' | 'south_bird';
export type SevenLuminaryType = 'wood' | 'metal' | 'earth' | 'sun' | 'moon' | 'fire' | 'water';

export type Mansion28Code =
  | 'jiao'
  | 'kang'
  | 'di'
  | 'fang'
  | 'xin'
  | 'wei_east'
  | 'ji'
  | 'dou'
  | 'niu'
  | 'nv'
  | 'xu_north'
  | 'wei_north'
  | 'shi'
  | 'bi_north'
  | 'kui'
  | 'lou'
  | 'wei_west'
  | 'mao'
  | 'bi_west'
  | 'zui'
  | 'shen'
  | 'jing'
  | 'gui'
  | 'liu'
  | 'xing'
  | 'zhang'
  | 'yi'
  | 'zhen';

export type Mansion27Code = Exclude<Mansion28Code, 'niu'>;

export interface Mansion28Descriptor {
  readonly index28: number;
  readonly code: Mansion28Code;
  readonly group: CardinalPalaceGroup;
  readonly luminary: SevenLuminaryType;
}

export interface Mansion27Descriptor {
  readonly index27: number;
  readonly code: Mansion27Code;
  readonly index28: number;
  readonly group: CardinalPalaceGroup;
  readonly luminary: SevenLuminaryType;
}

export const MANSIONS_28: readonly Mansion28Descriptor[] = [
  { index28: 0, code: 'jiao', group: 'east_azure', luminary: 'wood' },
  { index28: 1, code: 'kang', group: 'east_azure', luminary: 'metal' },
  { index28: 2, code: 'di', group: 'east_azure', luminary: 'earth' },
  { index28: 3, code: 'fang', group: 'east_azure', luminary: 'sun' },
  { index28: 4, code: 'xin', group: 'east_azure', luminary: 'moon' },
  { index28: 5, code: 'wei_east', group: 'east_azure', luminary: 'fire' },
  { index28: 6, code: 'ji', group: 'east_azure', luminary: 'water' },
  { index28: 7, code: 'dou', group: 'north_tortoise', luminary: 'wood' },
  { index28: 8, code: 'niu', group: 'north_tortoise', luminary: 'metal' },
  { index28: 9, code: 'nv', group: 'north_tortoise', luminary: 'earth' },
  { index28: 10, code: 'xu_north', group: 'north_tortoise', luminary: 'sun' },
  { index28: 11, code: 'wei_north', group: 'north_tortoise', luminary: 'moon' },
  { index28: 12, code: 'shi', group: 'north_tortoise', luminary: 'fire' },
  { index28: 13, code: 'bi_north', group: 'north_tortoise', luminary: 'water' },
  { index28: 14, code: 'kui', group: 'west_tiger', luminary: 'wood' },
  { index28: 15, code: 'lou', group: 'west_tiger', luminary: 'metal' },
  { index28: 16, code: 'wei_west', group: 'west_tiger', luminary: 'earth' },
  { index28: 17, code: 'mao', group: 'west_tiger', luminary: 'sun' },
  { index28: 18, code: 'bi_west', group: 'west_tiger', luminary: 'moon' },
  { index28: 19, code: 'zui', group: 'west_tiger', luminary: 'fire' },
  { index28: 20, code: 'shen', group: 'west_tiger', luminary: 'water' },
  { index28: 21, code: 'jing', group: 'south_bird', luminary: 'wood' },
  { index28: 22, code: 'gui', group: 'south_bird', luminary: 'metal' },
  { index28: 23, code: 'liu', group: 'south_bird', luminary: 'earth' },
  { index28: 24, code: 'xing', group: 'south_bird', luminary: 'sun' },
  { index28: 25, code: 'zhang', group: 'south_bird', luminary: 'moon' },
  { index28: 26, code: 'yi', group: 'south_bird', luminary: 'fire' },
  { index28: 27, code: 'zhen', group: 'south_bird', luminary: 'water' },
] as const;

export const MANSIONS_27: readonly Mansion27Descriptor[] = MANSIONS_28.filter(
  (m): m is Mansion28Descriptor & { readonly code: Mansion27Code } => m.code !== 'niu',
).map((m, idx) => ({
  index27: idx,
  code: m.code,
  index28: m.index28,
  group: m.group,
  luminary: m.luminary,
}));

export function getMansion28(index: number): Mansion28Descriptor {
  const idx = ((index % 28) + 28) % 28;
  return MANSIONS_28[idx] as Mansion28Descriptor;
}

export function getMansion27(index: number): Mansion27Descriptor {
  const idx = ((index % 27) + 27) % 27;
  return MANSIONS_27[idx] as Mansion27Descriptor;
}

/** Directed forward ring distance from `fromIdx` to `toIdx` on an N-mansion ring (27 or 28) */
export function mansionForwardDistance(fromIdx: number, toIdx: number, ringSize: 27 | 28): number {
  const a = ((fromIdx % ringSize) + ringSize) % ringSize;
  const b = ((toIdx % ringSize) + ringSize) % ringSize;
  return (b - a + ringSize) % ringSize;
}

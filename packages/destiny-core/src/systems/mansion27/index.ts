import type { CanonicalTimeContext } from '../../kernel/index.js';
import { MANSIONS_27 } from '../../primitives/mansions.registry.js';
import { required } from '../../primitives/checked.js';
import { mod, requireInteger } from '../liuyao/engine.js';

/** Full-moon anchors, month 1..12, Sukuyokyo volume 2. Leap months repeat the nominal month. */
const FULL_MOON = [25, 0, 2, 4, 6, 8, 11, 14, 16, 18, 21, 23] as const;
export interface Mansion27Provenance {
  readonly id: string;
  readonly clauseKey: 'mansion27:birth' | 'mansion27:relation';
  readonly sourceBook: 'Sukuyokyo';
  readonly section: string;
  readonly sourceUri: string;
  readonly editionNote: string;
  readonly licenseBasis: 'public_domain';
  readonly inputs: Readonly<Record<string, number | boolean>>;
}
export function resolveMansion27ForBirth(timeContext: CanonicalTimeContext) {
  const { lunarMonth, lunarDay, isLeapMonth, lunarMonthDayCount } = timeContext.lunarDate;
  requireInteger(lunarMonth, 1, 12);
  requireInteger(lunarMonthDayCount, 29, 30);
  requireInteger(lunarDay, 1, lunarMonthDayCount);
  const index27 = mod(required(FULL_MOON[lunarMonth - 1]) + lunarDay - 15, 27);
  return {
    ...required(MANSIONS_27[index27]),
    name: required(MANSIONS_27[index27]).code,
    clauseKey: 'mansion27:birth' as const,
    ruleProfile: 'sukuyokyo_full_moon' as const,
    provenance: [
      {
        id: 'mansion27:birth',
        clauseKey: 'mansion27:birth',
        sourceBook: 'Sukuyokyo',
        section: 'Volume 2: lunar month full-moon anchors',
        sourceUri: 'urn:cbeta:T21n1299',
        editionNote: 'Tang public-domain text; original structural implementation',
        licenseBasis: 'public_domain',
        inputs: { lunarMonth, lunarDay, isLeapMonth },
      },
    ] satisfies Mansion27Provenance[],
  } as const;
}
export type Mansion27BirthResult = ReturnType<typeof resolveMansion27ForBirth>;
export type Mansion27Operand = number | Pick<Mansion27BirthResult, 'index27'>;
const ROLES = ['ming', 'rong', 'shuai', 'an', 'wei', 'cheng', 'huai', 'you', 'qin'] as const;
function relationKind(distance: number) {
  const residue = distance % 9;
  return distance === 0
    ? 'ming'
    : residue === 0
      ? 'yetai'
      : [1, 8].includes(residue)
        ? 'rongqin'
        : [2, 7].includes(residue)
          ? 'youshuai'
          : [3, 6].includes(residue)
            ? 'anhuai'
            : 'weicheng';
}
export function evaluateMansion27Relation(left: Mansion27Operand, right: Mansion27Operand) {
  const l = typeof left === 'number' ? left : left.index27;
  const r = typeof right === 'number' ? right : right.index27;
  requireInteger(l, 0, 26);
  requireInteger(r, 0, 26);
  const distance = mod(r - l, 27);
  const reverseDistance = mod(l - r, 27);
  const role = (d: number) =>
    d === 9 ? ('ye' as const) : d === 18 ? ('tai' as const) : required(ROLES[d % 9]);
  const residue = distance % 9;
  const relation = relationKind(distance);
  const shortest = Math.min(distance, reverseDistance);
  return {
    relation,
    distance,
    reverseDistance,
    range: residue === 0 ? null : shortest <= 4 ? 'near' : shortest <= 8 ? 'middle' : 'far',
    leftToRight: role(distance),
    rightToLeft: role(reverseDistance),
    direction: distance === 0 ? 'symmetric' : 'reciprocal',
    attackDefense:
      relation === 'anhuai'
        ? {
            attacker: role(distance) === 'an' ? 'left' : 'right',
            defender: role(distance) === 'an' ? 'right' : 'left',
          }
        : null,
    clauseKey: 'mansion27:relation' as const,
    provenance: [
      {
        id: 'mansion27:relation',
        clauseKey: 'mansion27:relation',
        sourceBook: 'Sukuyokyo',
        section: 'Volume 2: three nines',
        sourceUri: 'urn:cbeta:T21n1299',
        editionNote: 'Tang public-domain text; original structural implementation',
        licenseBasis: 'public_domain',
        inputs: { left: l, right: r, distance, reverseDistance },
      },
    ] satisfies Mansion27Provenance[],
  } as const;
}
export type Mansion27RelationResult = ReturnType<typeof evaluateMansion27Relation>;

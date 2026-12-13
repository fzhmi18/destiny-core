import { lifeGua } from './engine.js';
import { GUA_MASK, YOUNIAN } from './foundation.registry.js';
import { required } from '../../primitives/checked.js';
import type { ObservabilityLimitation } from '../../types/index.js';
export interface BazhaiPersonalDirectionsInput {
  /** Lichun solar year, identical to evaluateFengshui resident year. */
  readonly birthYear: number;
  readonly gender: 'male' | 'female';
  readonly ruleProfile?: 'lichun_life_gua';
}
const PALACES = [
  [1, 'kan', 'N'],
  [2, 'kun', 'SW'],
  [3, 'zhen', 'E'],
  [4, 'xun', 'SE'],
  [6, 'qian', 'NW'],
  [7, 'dui', 'W'],
  [8, 'gen', 'NE'],
  [9, 'li', 'S'],
] as const;
export function evaluateBazhaiPersonalDirections(input: BazhaiPersonalDirectionsInput) {
  if (input.ruleProfile !== undefined && input.ruleProfile !== 'lichun_life_gua')
    throw new TypeError('Unknown Bazhai rule profile.');
  const resident = lifeGua(input.birthYear, input.gender);
  const guaName = required(PALACES.find(([gua]) => gua === resident.gua))[1];
  const directions = PALACES.map(([gua, , direction]) => {
    const star = required(YOUNIAN[required(GUA_MASK[resident.gua]) ^ required(GUA_MASK[gua])]);
    return {
      direction,
      gua,
      star,
      auspicious: ['shengqi', 'tianyi', 'yanian', 'fuwei'].includes(star),
    };
  });
  return {
    ...resident,
    guaName,
    ruleProfile: 'lichun_life_gua' as const,
    directions,
    auspiciousDirections: directions.filter((d) => d.auspicious),
    inauspiciousDirections: directions.filter((d) => !d.auspicious),
    clauseKey: 'fengshui:bazhai_personal' as const,
    observabilityLimitations: [
      {
        code: 'UNOBSERVABLE_EXTERNAL_LUANTOU',
        systemId: 'fengshui',
        affectedNodeIds: ['fengshui:bazhai_personal'],
        severity: 'warning',
        clauseKey: 'fengshui:external_landform',
      },
    ] satisfies ObservabilityLimitation[],
  };
}
export type BazhaiPersonalDirectionsResult = ReturnType<typeof evaluateBazhaiPersonalDirections>;

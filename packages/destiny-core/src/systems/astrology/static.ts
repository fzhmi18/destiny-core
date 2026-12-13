import { DestinyValidationError } from '../../types/errors.js';
import type { AstrologyChart } from './adapter.js';
import { lillyDignityScore, TRADITIONAL_RULERS } from './dignities.js';
import type { ThemeDomain } from '../../types/index.js';
export const ASTROLOGY_HOUSE_DOMAINS: readonly ThemeDomain[] = [
  'vitality_self',
  'wealth_resource',
  'intellect_creativity',
  'wealth_resource',
  'intellect_creativity',
  'risk_challenge',
  'relationship_union',
  'risk_challenge',
  'mobility_change',
  'career_authority',
  'social_alliance',
  'risk_challenge',
];

/** Four inspectable diagnostic dimensions; no unsupported deterministic life predictions. */
export function diagnoseAstrologyStatic(chart: AstrologyChart) {
  const house = (number: number) => {
    const cusp = chart.cusps[number - 1] as number;
    const ruler = TRADITIONAL_RULERS[Math.floor(cusp / 30)] as string;
    const body = chart.bodies[ruler];
    if (!body)
      throw new DestinyValidationError('ERR_MISSING_EVIDENCE', 'Missing diagnostic ruler.');
    return {
      house: number,
      cusp,
      ruler,
      rulerHouse: body.house,
      rulerDignity: lillyDignityScore(ruler, body.longitude, chart.dayChart),
      occupants: Object.entries(chart.bodies)
        .filter(([, b]) => b.house === number)
        .map(([name]) => name),
    };
  };
  return {
    temperament: {
      sun: chart.bodies.sun,
      moon: chart.bodies.moon,
      asc: chart.angles.asc,
      sect: chart.dayChart ? 'day' : 'night',
    },
    career: house(10),
    relationships: house(7),
    resources: { earned: house(2), shared: house(8) },
  };
}

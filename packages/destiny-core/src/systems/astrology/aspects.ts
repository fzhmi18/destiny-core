import { getCaelus } from './peer-caelus.js';
import type { AstrologyChart, AstrologyBody } from './adapter.js';
import { angularDistance, type AstrologyRuleProfile } from './profile.js';
export const ASPECT_ANGLES = {
  conjunction: 0,
  sextile: 60,
  square: 90,
  trine: 120,
  opposition: 180,
  semisextile: 30,
  semisquare: 45,
  quintile: 72,
  sesquisquare: 135,
  biquintile: 144,
  quincunx: 150,
} as const;
const MOIETY: Readonly<Record<string, number>> = {
  sun: 15,
  moon: 12,
  mercury: 7,
  venus: 7,
  mars: 7.5,
  jupiter: 9,
  saturn: 9,
};
const MODERN_ORBS: Readonly<Record<string, number>> = {
  conjunction: 8,
  sextile: 4,
  square: 6,
  trine: 6,
  opposition: 8,
};
export interface AstrologyAspect {
  readonly a: string;
  readonly b: string;
  readonly aspect: string;
  readonly angle: number;
  readonly errorDegrees: number;
  readonly phase: 'applying' | 'separating' | 'exact';
}
export function compareAspectBodies(
  aName: string,
  a: AstrologyBody,
  bName: string,
  b: AstrologyBody,
  profile: AstrologyRuleProfile,
): AstrologyAspect[] {
  const majorOnly = profile.school === 'traditional_hellenistic';
  return Object.entries(ASPECT_ANGLES)
    .filter(([name]) => !majorOnly || Object.hasOwn(MODERN_ORBS, name))
    .flatMap(([aspect, angle]) => {
      const orb =
        profile.orbMode === 'moiety'
          ? ((MOIETY[aName] ?? 5) + (MOIETY[bName] ?? 5)) / 2
          : (MODERN_ORBS[aspect] ?? 2);
      const errorDegrees = Math.abs(angularDistance(a.longitude, b.longitude) - angle);
      if (errorDegrees > orb) return [];
      return [
        {
          a: aName,
          b: bName,
          aspect,
          angle,
          errorDegrees,
          phase: getCaelus().aspectPhase(a.longitude, a.speed, b.longitude, b.speed, angle),
        },
      ];
    });
}
export function computeAspects(chart: AstrologyChart): AstrologyAspect[] {
  const entries = Object.entries(chart.bodies).filter(
    ([name]) => !['south_node', 'north_node', 'lilith'].includes(name),
  );
  return entries.flatMap(([aName, a], i) =>
    entries
      .slice(i + 1)
      .flatMap(([bName, b]) => compareAspectBodies(aName, a, bName, b, chart.profile)),
  );
}
function combinations<T>(items: readonly T[], count: number): T[][] {
  if (count === 0) return [[]];
  return items.flatMap((item, i) =>
    combinations(items.slice(i + 1), count - 1).map((tail) => [item, ...tail]),
  );
}
const PATTERNS = [
  { code: 'grand_trine', size: 3, angles: [120, 120, 120] },
  { code: 't_square', size: 3, angles: [90, 90, 180] },
  { code: 'yod', size: 3, angles: [60, 150, 150] },
  { code: 'grand_cross', size: 4, angles: [90, 90, 90, 90, 180, 180] },
  { code: 'kite', size: 4, angles: [60, 60, 120, 120, 120, 180] },
  { code: 'mystic_rectangle', size: 4, angles: [60, 60, 120, 120, 180, 180] },
] as const;
export function detectAspectPatterns(chart: AstrologyChart) {
  const planets = Object.keys(chart.bodies).filter(
    (name) => !['north_node', 'south_node', 'lilith', 'chiron'].includes(name),
  );
  const patterns = PATTERNS.flatMap((rule) =>
    combinations(planets, rule.size).flatMap((members) => {
      const distances = combinations(members, 2)
        .map((pair) =>
          angularDistance(
            chart.bodies[pair[0] as string]?.longitude ?? 0,
            chart.bodies[pair[1] as string]?.longitude ?? 0,
          ),
        )
        .sort((a, b) => a - b);
      const errors = distances.map((distance, i) => Math.abs(distance - (rule.angles[i] ?? 0)));
      return errors.every((error) => error <= 3)
        ? [{ code: rule.code as string, members, maxErrorDegrees: Math.max(...errors) }]
        : [];
    }),
  );
  for (let sign = 0; sign < 12; sign++) {
    const members = planets.filter((name) => chart.bodies[name]?.sign === sign);
    if (members.length >= 3)
      patterns.push({ code: 'stellium_same_sign', members, maxErrorDegrees: 0 });
  }
  return patterns;
}

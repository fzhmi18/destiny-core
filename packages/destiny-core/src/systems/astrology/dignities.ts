import { getCaelus } from './peer-caelus.js';
import { mod360 } from './profile.js';

export const TRADITIONAL_RULERS = [
  'mars',
  'venus',
  'mercury',
  'moon',
  'sun',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'saturn',
  'jupiter',
] as const;
/** Lilly, Christian Astrology (1647), p104. Taurus fourth term corrected to 26. */
const LILLY_TERMS: readonly (readonly (readonly [string, number])[])[] = [
  [
    ['jupiter', 6],
    ['venus', 14],
    ['mercury', 21],
    ['mars', 26],
    ['saturn', 30],
  ],
  [
    ['venus', 8],
    ['mercury', 15],
    ['jupiter', 22],
    ['saturn', 26],
    ['mars', 30],
  ],
  [
    ['mercury', 7],
    ['jupiter', 14],
    ['venus', 21],
    ['saturn', 25],
    ['mars', 30],
  ],
  [
    ['mars', 6],
    ['jupiter', 13],
    ['mercury', 20],
    ['venus', 27],
    ['saturn', 30],
  ],
  [
    ['saturn', 6],
    ['mercury', 13],
    ['venus', 19],
    ['jupiter', 25],
    ['mars', 30],
  ],
  [
    ['mercury', 7],
    ['venus', 13],
    ['jupiter', 18],
    ['saturn', 24],
    ['mars', 30],
  ],
  [
    ['saturn', 6],
    ['venus', 11],
    ['jupiter', 19],
    ['mercury', 24],
    ['mars', 30],
  ],
  [
    ['mars', 6],
    ['jupiter', 14],
    ['venus', 21],
    ['mercury', 27],
    ['saturn', 30],
  ],
  [
    ['jupiter', 8],
    ['venus', 14],
    ['mercury', 19],
    ['saturn', 25],
    ['mars', 30],
  ],
  [
    ['venus', 6],
    ['mercury', 12],
    ['jupiter', 19],
    ['mars', 25],
    ['saturn', 30],
  ],
  [
    ['saturn', 6],
    ['mercury', 12],
    ['venus', 20],
    ['jupiter', 25],
    ['mars', 30],
  ],
  [
    ['venus', 8],
    ['jupiter', 14],
    ['mercury', 20],
    ['mars', 26],
    ['saturn', 30],
  ],
];
const TRIPLICITY = [
  ['sun', 'jupiter'],
  ['venus', 'moon'],
  ['saturn', 'mercury'],
  ['mars', 'mars'],
] as const;
export const LILLY_HOUSE_STRENGTH = [5, 3, 1, 4, 3, -2, 4, -2, 2, 5, 4, -5] as const;
export function lillyDignityScore(planet: string, longitude: number, dayChart: boolean) {
  const lon = mod360(longitude),
    sign = Math.floor(lon / 30);
  const traditional = (TRADITIONAL_RULERS as readonly string[]).includes(planet);
  const held = traditional ? getCaelus().dignities(planet, sign) : [];
  const triplicityRuler = TRIPLICITY[sign % 4]?.[dayChart ? 0 : 1];
  const termRuler = LILLY_TERMS[sign]?.find(([, upper]) => lon % 30 < upper)?.[0];
  const contributions = baseContributions(held);
  contributions.triplicity = scoreCondition(traditional, planet, triplicityRuler, 3);
  contributions.term = scoreCondition(traditional, planet, termRuler, 2);
  contributions.face = scoreCondition(traditional, planet, getCaelus().faceRuler(lon), 1);
  return {
    planet,
    contributions,
    total: Object.values(contributions).reduce((a, b) => a + b, 0),
    termRuler: termRuler ?? null,
    peregrine:
      traditional &&
      Object.entries(contributions)
        .filter(([key]) => !['detriment', 'fall'].includes(key))
        .every(([, value]) => value === 0),
    source: 'Lilly 1647 p104; Ptolemaic terms, sect-dependent triplicity',
  };
}
function scoreCondition(
  traditional: boolean,
  planet: string,
  ruler: string | undefined,
  score: number,
): number {
  return traditional && planet === ruler ? score : 0;
}
function baseContributions(held: readonly string[]) {
  return {
    domicile: held.includes('domicile') ? 5 : 0,
    exaltation: held.includes('exaltation') ? 4 : 0,
    triplicity: 0,
    term: 0,
    face: 0,
    detriment: held.includes('detriment') ? -5 : 0,
    fall: held.includes('fall') ? -4 : 0,
  };
}

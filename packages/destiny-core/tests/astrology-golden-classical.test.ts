import { describe, expect, it } from 'vitest';
import {
  annualProfection,
  computeAstrologyChart,
  DEFAULT_ASTROLOGY_PROFILE,
  findExactTransits,
  lillyDignityScore,
  planetLongitude,
} from '../src/systems/astrology/index.js';

describe('Western Astrology Independent Classical Golden Suite', () => {
  // 1. William Lilly Christian Astrology (1647) Essential Dignity exact point totals
  const LILLY_CASES: readonly (readonly [string, number, boolean, number, boolean])[] = [
    // [planet, longitudeDeg, dayChart, expectedScore, expectedPeregrine]
    // Sun in Leo 5 deg (day): Domicile(+5) + Day Triplicity(+3) = +8
    ['sun', 125, true, 8, false],
    // Sun in Leo 5 deg (night): Domicile(+5) only (Jupiter rules fire at night) = +5
    ['sun', 125, false, 5, false],
    // Sun in Aries 19 deg (day): Exaltation(+4) + Day Triplicity(+3) = +7 (Face 10-20 Aries is Sun! +1 -> +8)
    ['sun', 19, true, 8, false],
    // Sun in Libra 5 deg (day): Fall(-4), peregrine=true
    ['sun', 185, true, -4, true],
    // Sun in Aquarius 5 deg (day): Detriment(-5), peregrine=true
    ['sun', 305, true, -5, true],
    // Moon in Cancer 15 deg (night): Domicile(+5) = +5 (Mars rules water triplicity; Mercury term; Mercury face)
    ['moon', 105, false, 5, false],
    // Moon in Taurus 2 deg (night): Exaltation(+4) + Night Triplicity(+3) = +7
    ['moon', 32, false, 7, false],
    // Moon in Capricorn 5 deg (day): Detriment(-5), peregrine=true
    ['moon', 275, true, -5, true],
    // Mercury in Virgo 3 deg (day): Domicile(+5) + Exaltation(+4) + Term(+2) = +11
    ['mercury', 153, true, 11, false],
    // Venus in Taurus 3 deg (day): Domicile(+5) + Day Triplicity(+3) + Term(+2) = +10
    ['venus', 33, true, 10, false],
    // Saturn in Taurus 25.5 deg (day): Lilly corrected Taurus 4th term 22-26 (+2) + Face 20-30 Saturn (+1) = +3
    ['saturn', 55.5, true, 3, false],
    // Mars in Aries 22 deg (day): Domicile(+5) + Term 21-26(+2) = +7
    ['mars', 22, true, 7, false],
    // Jupiter in Sagittarius 3 deg (night): Domicile(+5) + Night Triplicity(+3) + Term 0-8(+2) = +10
    ['jupiter', 243, false, 10, false],
    // Saturn in Aquarius 3 deg (day): Domicile(+5) + Day Triplicity(+3) + Term 0-6(+2) = +10
    ['saturn', 303, true, 10, false],
  ];

  it.each(LILLY_CASES)(
    'Lilly essential dignity %s at %f deg (day=%s) -> score=%i, peregrine=%s',
    (planet, lon, dayChart, expectedScore, expectedPeregrine) => {
      const res = lillyDignityScore(planet, lon, dayChart);
      expect(res.total).toBe(expectedScore);
      expect(res.peregrine).toBe(expectedPeregrine);
    },
  );

  // 2. Real ephemeris triple retrograde transit loop (Mercury 2024 April retrograde across 21 deg Aries)
  it('detects all three exact crossings (direct -> retrograde -> direct) of Mercury 2024-04 retrograde loop', () => {
    const startMs = Date.UTC(2024, 2, 15, 0, 0, 0);
    const endMs = Date.UTC(2024, 4, 20, 0, 0, 0);
    const pos = (ms: number) => planetLongitude('mercury', ms, DEFAULT_ASTROLOGY_PROFILE);
    const hits = findExactTransits(pos, 21, 0, startMs, endMs, 0.25);

    expect(hits).toHaveLength(3);
    expect(hits.map((h) => h.direction)).toEqual(['direct', 'retrograde', 'direct']);
    for (const h of hits) {
      expect(h.errorDegrees).toBeLessThan(0.001);
    }
    // Verify chronological spacing across the retrograde loop (~Mar 23, ~Apr 12, ~May 8)
    const dates = hits.map((h) => new Date(h.utcMs).toISOString().slice(0, 10));
    expect(dates[0]?.startsWith('2024-03-')).toBe(true);
    expect(dates[1]?.startsWith('2024-04-')).toBe(true);
    expect(dates[2]?.startsWith('2024-05-')).toBe(true);
  });

  // 3. Annual Profection (年度小限) 24-year full 2-cycle verification of house & traditional Lord of the Year
  it('computes exact Annual Profection house and traditional Lord of the Year across ages 0..23', () => {
    const chart = computeAstrologyChart(
      Date.UTC(1990, 5, 15, 4, 0, 0),
      31.23,
      121.47,
      DEFAULT_ASTROLOGY_PROFILE,
    );
    const ascSign = Math.floor(chart.angles.asc / 30);
    const traditionalRulers = [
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

    for (let age = 0; age < 24; age += 1) {
      const prof = annualProfection(chart, age);
      const expectedSign = (ascSign + age) % 12;
      expect(prof.house).toBe((age % 12) + 1);
      expect(prof.sign).toBe(expectedSign);
      expect(prof.lordOfYear).toBe(traditionalRulers[expectedSign]);
    }
  });
});

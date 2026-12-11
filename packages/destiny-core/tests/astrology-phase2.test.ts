import { describe, expect, it } from 'vitest';
import {
  computeAstrologyChart,
  DEFAULT_ASTROLOGY_PROFILE,
  findExactTransits,
  computeFortune,
} from '../src/systems/astrology/index.js';
describe('Astrology numerical core', () => {
  it('retains two near-station crossings inside one scan interval', () => {
    const position = (ms: number) =>
      100 + (ms / 86400000 - 5) * (ms / 86400000 - 5.001) * (ms / 86400000 - 8);
    const hits = findExactTransits(position, 100, 0, 0, 10 * 86400000);
    expect(hits).toHaveLength(3);
    expect(hits[0]?.utcMs / 86400000).toBeCloseTo(5, 5);
    expect(hits[1]?.utcMs / 86400000).toBeCloseTo(5.001, 5);
    expect(hits[2]?.utcMs / 86400000).toBeCloseTo(8, 5);
  });
  it('degrades polar Placidus with an explicit warning', () => {
    const chart = computeAstrologyChart(Date.UTC(2000, 0, 1, 12), 78, 15);
    expect(chart.effectiveHouseSystem).toBe('porphyry');
    expect(chart.warnings).toContain('POLAR_HOUSE_FALLBACK');
    expect(chart.cusps).toHaveLength(12);
  });
  it('uses opposite day/night fortune formulas and retains arcseconds', () => {
    expect(computeFortune(350, 10, 40, true)).toBe(20);
    expect(computeFortune(350, 10, 40, false)).toBe(320);
    const chart = computeAstrologyChart(Date.UTC(2000, 0, 1, 12), 0, 0, {
      ...DEFAULT_ASTROLOGY_PROFILE,
      houseSystem: 'whole_sign',
    });
    expect(chart.bodies.sun?.longitude).toBeCloseTo(280.37, 1);
    expect(chart.bodies.sun?.longitudeArcseconds).toBeGreaterThan(1000000);
  });
  it('finds all three crossings of a retrograde loop without a 180 degree wrap false hit', () => {
    // Independent analytic trajectory with three known roots: day 2, 5 and 8.
    const position = (ms: number) =>
      100 + ((ms / 86400000 - 2) * (ms / 86400000 - 5) * (ms / 86400000 - 8)) / 20;
    const hits = findExactTransits(position, 100, 0, 0, 10 * 86400000, 0.25);
    expect(hits).toHaveLength(3);
    expect(hits.map((h) => h.utcMs / 86400000)).toEqual(
      expect.arrayContaining([expect.closeTo(2, 4), expect.closeTo(5, 4), expect.closeTo(8, 4)]),
    );
  });
});

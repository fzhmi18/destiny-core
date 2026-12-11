import { describe, expect, it } from 'vitest';
import {
  computeAstrologyChart,
  detectAspectPatterns,
  compareAspectBodies,
  DEFAULT_ASTROLOGY_PROFILE,
  dispositorGraph,
  houseOf,
  type AstrologyChart,
  type AstrologyBody,
} from '../src/systems/astrology/index.js';
const base = computeAstrologyChart(Date.UTC(2000, 0, 1, 12), 0, 0);
function geometry(longitudes: readonly number[]): AstrologyChart {
  const names = ['sun', 'moon', 'mercury', 'venus'];
  return {
    ...base,
    bodies: Object.fromEntries(
      longitudes.map((longitude, i) => [
        names[i] as string,
        {
          ...(base.bodies.sun as AstrologyBody),
          longitude,
          longitudeArcseconds: longitude * 3600,
          sign: Math.floor(longitude / 30),
          speed: 0,
        },
      ]),
    ),
  };
}
describe('Astrology aspect topology and policy boundaries', () => {
  for (const [code, longitudes] of [
    ['grand_trine', [0, 120, 240]],
    ['t_square', [0, 90, 180]],
    ['grand_cross', [0, 90, 180, 270]],
    ['yod', [0, 60, 210]],
    ['kite', [0, 120, 240, 180]],
    ['mystic_rectangle', [0, 60, 180, 240]],
    ['stellium_same_sign', [0, 10, 20]],
  ] as const)
    it(`recognizes ${code} from its full geometry`, () => {
      expect(detectAspectPatterns(geometry(longitudes)).some((p) => p.code === code)).toBe(true);
    });
  it('distinguishes closing, opening and exact aspects using both relative velocities', () => {
    const a = { ...(base.bodies.sun as AstrologyBody), longitude: 0, speed: 0 };
    const body = (longitude: number, speed: number): AstrologyBody => ({ ...a, longitude, speed });
    expect(
      compareAspectBodies('sun', a, 'moon', body(118, 1), DEFAULT_ASTROLOGY_PROFILE).find(
        (a) => a.aspect === 'trine',
      )?.phase,
    ).toBe('applying');
    expect(
      compareAspectBodies('sun', a, 'moon', body(122, 1), DEFAULT_ASTROLOGY_PROFILE).find(
        (a) => a.aspect === 'trine',
      )?.phase,
    ).toBe('separating');
    expect(
      compareAspectBodies('sun', a, 'moon', body(120, -1), DEFAULT_ASTROLOGY_PROFILE).find(
        (a) => a.aspect === 'trine',
      )?.phase,
    ).toBe('exact');
    expect(
      compareAspectBodies('sun', a, 'moon', body(10, 1), DEFAULT_ASTROLOGY_PROFILE).some(
        (a) => a.aspect === 'conjunction',
      ),
    ).toBe(false);
    expect(
      compareAspectBodies('sun', a, 'moon', body(10, 1), {
        ...DEFAULT_ASTROLOGY_PROFILE,
        orbMode: 'moiety',
      }).some((a) => a.aspect === 'conjunction'),
    ).toBe(true);
  });
  for (const houseSystem of ['placidus', 'whole_sign', 'koch', 'equal', 'porphyry'] as const)
    it(`computes ${houseSystem} cusps in the selected sidereal frame`, () => {
      const chart = computeAstrologyChart(Date.UTC(2000, 0, 1, 12), 40, 116, {
        ...DEFAULT_ASTROLOGY_PROFILE,
        zodiac: 'sidereal_fagan_bradley',
        houseSystem,
      });
      expect(chart.cusps.every((c) => c >= 0 && c < 360)).toBe(true);
      expect(Object.values(chart.bodies).every((b) => b.house >= 1 && b.house <= 12)).toBe(true);
      expect(dispositorGraph(chart).chains.every((c) => c.cycle.length >= 1)).toBe(true);
      expect(chart.warnings).toEqual([]);
    });
  it('handles house-cusp boundaries and rejects degenerate geometry', () => {
    const cusps = Array.from({ length: 12 }, (_, i) => (350 + i * 30) % 360);
    expect(houseOf(350, cusps)).toBe(1);
    expect(houseOf(20, cusps)).toBe(2);
    expect(() => houseOf(20, Array(12).fill(0))).toThrow();
    expect(() => computeAstrologyChart(NaN, 0, 0)).toThrow();
    expect(() => computeAstrologyChart(Date.now(), 90, 0)).toThrow();
  });
});

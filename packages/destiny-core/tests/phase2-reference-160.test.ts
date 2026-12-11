import { describe, expect, it } from 'vitest';
import ziweiCases from './fixtures/ziwei-80.json';
import astrologyCases from './fixtures/astrology-80.json';
import { adaptIztro, DEFAULT_ZIWEI_PROFILE } from '../src/systems/ziwei/index.js';
import {
  planetLongitude,
  angularDistance,
  type PLANET_BODIES,
} from '../src/systems/astrology/index.js';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
describe('Ziwei eighty pinned upstream reference charts', () => {
  for (const fixture of ziweiCases.cases)
    it(`${fixture.date}, hour ${fixture.hourIndex}, ${fixture.gender}`, () => {
      const [year, month, day] = fixture.date.split('-').map(Number);
      const time = resolveCanonicalTimeContext({
        civilParts: {
          year: year as number,
          month: month as number,
          day: day as number,
          hour: fixture.hourIndex * 2,
          minute: 0,
          second: 0,
        },
        explicitUtcOffsetMinutes: 480,
        latitudeDeg: 30,
        longitudeDeg: 120,
        useTrueSolarTime: false,
        disableChinaDst: true,
      });
      const chart = adaptIztro(time, fixture.gender as 'male' | 'female', DEFAULT_ZIWEI_PROFILE);
      expect(chart.fiveElementsClass).toBe(fixture.fiveElementsClass);
      expect(chart.soul).toBe(fixture.soul);
      expect(chart.body).toBe(fixture.body);
      expect(
        chart.palaces.map((p) => ({
          index: p.index,
          name: p.name,
          stem: p.heavenlyStem,
          branch: p.earthlyBranch,
          body: p.isBodyPalace,
          origin: p.isOriginalPalace,
          majorStars: p.majorStars.map((s) => ({ name: s.name, brightness: s.brightness ?? null })),
        })),
      ).toEqual(fixture.palaces);
    });
});
describe('Astrology eighty independent ephemeris cross-checks, ten planets each', () => {
  for (const fixture of astrologyCases.cases)
    it(new Date(fixture.utcMs).toISOString(), () => {
      for (const [planet, expected] of Object.entries(fixture.longitudeDegrees)) {
        const actual = planetLongitude(planet as keyof typeof PLANET_BODIES, fixture.utcMs);
        expect(angularDistance(actual, expected) * 3600, `${planet} arcsecond error`).toBeLessThan(
          astrologyCases.toleranceArcseconds,
        );
      }
    });
});

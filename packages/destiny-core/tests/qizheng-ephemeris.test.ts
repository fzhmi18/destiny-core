import { expect, it } from 'vitest';
import { computeGeocentricEclipticPosition } from '../src/kernel/index.js';
import { planetLongitude } from '../src/systems/astrology/adapter.js';
import { Body, Ecliptic, GeoVector } from 'astronomy-engine';

it('shares the existing apparent ecliptic-of-date ephemeris without changing results', () => {
  for (const name of ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'] as const) {
    const utcMs = Date.UTC(2024, 7, 12, 2, 30);
    const p = computeGeocentricEclipticPosition(name, utcMs);
    const bodies = {
      sun: Body.Sun,
      moon: Body.Moon,
      mercury: Body.Mercury,
      venus: Body.Venus,
      mars: Body.Mars,
      jupiter: Body.Jupiter,
      saturn: Body.Saturn,
    };
    const reference = Ecliptic(GeoVector(bodies[name], new Date(utcMs), true));
    expect(p.longitudeDeg).toBe(((reference.elon % 360) + 360) % 360);
    expect(p.longitudeDeg).toBe(planetLongitude(name, utcMs));
    expect(p.latitudeDeg).toBeGreaterThanOrEqual(-90);
    expect(p.distanceAu).toBeGreaterThan(0);
    expect(p.speedDegPerDay).toBeGreaterThan(-30);
  }
});

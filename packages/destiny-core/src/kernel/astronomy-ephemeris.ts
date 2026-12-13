import { DestinyValidationError } from '../types/errors.js';
import { Body, Ecliptic, GeoVector } from 'astronomy-engine';

/** Apparent geocentric ecliptic-of-date positions, including aberration/light time. */
export const EPHEMERIS_BODIES = {
  sun: Body.Sun,
  moon: Body.Moon,
  mercury: Body.Mercury,
  venus: Body.Venus,
  mars: Body.Mars,
  jupiter: Body.Jupiter,
  saturn: Body.Saturn,
  uranus: Body.Uranus,
  neptune: Body.Neptune,
  pluto: Body.Pluto,
} as const;
export type EphemerisBody = keyof typeof EPHEMERIS_BODIES;
const normalize = (n: number) => ((n % 360) + 360) % 360;

export function computeGeocentricEclipticCoordinates(body: EphemerisBody, utcMs: number) {
  if (!Number.isFinite(utcMs) || !Number.isFinite(new Date(utcMs).getTime()))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid ephemeris UTC instant.');
  const p = Ecliptic(GeoVector(EPHEMERIS_BODIES[body], new Date(utcMs), true));
  return { longitudeDeg: normalize(p.elon), latitudeDeg: p.elat, distanceAu: p.vec.Length() };
}

export function computeGeocentricEclipticPosition(body: EphemerisBody, utcMs: number) {
  const before = computeGeocentricEclipticCoordinates(body, utcMs - 4320000);
  const after = computeGeocentricEclipticCoordinates(body, utcMs + 4320000);
  return {
    ...computeGeocentricEclipticCoordinates(body, utcMs),
    speedDegPerDay: (normalize(after.longitudeDeg - before.longitudeDeg + 180) - 180) / 0.1,
    speedMethod: 'centered_0.1_day' as const,
    frame: 'apparent_geocentric_ecliptic_of_date' as const,
    engine: 'astronomy-engine' as const,
  };
}

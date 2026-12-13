import { DestinyValidationError } from '../../types/errors.js';
import type { AstrologyChart } from './adapter.js';
import { compareAspectBodies } from './aspects.js';
import { angularDistance, mod360, signedAngle } from './profile.js';

/** The exactly antipodal midpoint is ambiguous and is surfaced, never arbitrarily chosen. */
export function compositeMidpoint(
  a: number,
  b: number,
): { longitude: number | null; ambiguous: boolean } {
  if (Math.abs(angularDistance(a, b) - 180) < 1e-9) return { longitude: null, ambiguous: true };
  return { longitude: mod360(a + signedAngle(b - a) / 2), ambiguous: false };
}
type SynastryChart = Pick<AstrologyChart, 'bodies' | 'angles' | 'profile'>;
export function astrologySynastry(a: SynastryChart, b: SynastryChart) {
  if (a.profile.zodiac !== b.profile.zodiac)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Synastry requires a shared zodiac frame.',
    );
  const contacts = Object.entries(a.bodies).flatMap(([aName, aBody]) =>
    Object.entries(b.bodies).flatMap(([bName, bBody]) =>
      compareAspectBodies(aName, aBody, bName, bBody, a.profile),
    ),
  );
  const composite = Object.fromEntries(
    Object.entries(a.bodies)
      .filter(([name]) => b.bodies[name])
      .map(([name, body]) => [
        name,
        compositeMidpoint(body.longitude, b.bodies[name]?.longitude ?? 0),
      ]),
  );
  return {
    contacts,
    composite,
    angles: {
      asc: compositeMidpoint(a.angles.asc, b.angles.asc),
      mc: compositeMidpoint(a.angles.mc, b.angles.mc),
    },
  };
}

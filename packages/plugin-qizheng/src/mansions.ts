import { DestinyValidationError } from 'destiny-core/types';
import { required } from './checked.js';
import { Ecliptic, Vector, MakeTime } from 'astronomy-engine';
import { getMansion28, normalizeDegrees360 as norm } from 'destiny-core/primitives';
import { MansionRegistrySchema } from './profile.js';
import type { MansionRegistry } from './profile.js';

/** DMS display uses truncation: rounding must never move a body across a boundary. */
export function degreesToDms(degrees: number) {
  if (!Number.isFinite(degrees) || degrees < 0)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid DMS angle.');
  const arcseconds = Math.floor(degrees * 3600 + 1e-9);
  return {
    degrees: Math.floor(arcseconds / 3600),
    minutes: Math.floor(arcseconds / 60) % 60,
    seconds: arcseconds % 60,
  };
}
export function locateMansion(longitudeDeg: number, raw: MansionRegistry) {
  if (!Number.isFinite(longitudeDeg))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Nonfinite mansion longitude.');
  const table = MansionRegistrySchema.parse(raw),
    rawPosition = norm(longitudeDeg) * 3600;
  // Absorb only binary conversion noise (< 0.1 microarcsecond), not display rounding.
  const position =
    Math.abs(rawPosition - Math.round(rawPosition)) < 1e-7
      ? Math.round(rawPosition) % 1296000
      : rawPosition;
  for (let i = 0; i < 28; i++) {
    const start = required(table.boundaries[i]).startArcseconds;
    const end = required(table.boundaries[(i + 1) % 28]).startArcseconds;
    const width = (end - start + 1296000) % 1296000,
      offset = (position - start + 1296000) % 1296000;
    if (offset < width)
      return {
        code: required(table.boundaries[i]).code,
        index: i,
        lord: getMansion28(i).luminary,
        offsetDeg: offset / 3600,
        widthDeg: width / 3600,
        dms: degreesToDms(offset / 3600),
        calibrationStatus: table.calibrationStatus,
        registryId: table.registryId,
      };
  }
  throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'No mansion segment contains position.');
}
export interface DistanceStarJ2000 {
  readonly mansionCode: string;
  readonly raHours: number;
  readonly decDeg: number;
}
/** Caller supplies an audited catalog. No private catalog or guessed distance-star identities. */
export function mansionRegistryFromJ2000(params: {
  readonly catalog: readonly DistanceStarJ2000[];
  readonly utcMs: number;
  readonly siderealOffsetDeg: number;
  readonly source: string;
  readonly registryId: string;
  readonly coordinateFrame: MansionRegistry['coordinateFrame'];
}): MansionRegistry {
  const t = MakeTime(new Date(params.utcMs));
  const boundaries = params.catalog.map((s) => {
    if (
      !Number.isFinite(s.raHours) ||
      s.raHours < 0 ||
      s.raHours >= 24 ||
      !Number.isFinite(s.decDeg) ||
      Math.abs(s.decDeg) > 90
    )
      throw new DestinyValidationError(
        'ERR_INVALID_ARGUMENT',
        'Invalid distance-star J2000 coordinates.',
      );
    const ra = (s.raHours * Math.PI) / 12,
      dec = (s.decDeg * Math.PI) / 180;
    const position = Ecliptic(
      new Vector(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec), t),
    );
    return {
      code: s.mansionCode,
      startArcseconds: Math.round(norm(position.elon - params.siderealOffsetDeg) * 3600) % 1296000,
    };
  });
  return MansionRegistrySchema.parse({
    registryId: params.registryId,
    source: params.source,
    calibrationStatus: 'custom',
    coordinateFrame: params.coordinateFrame,
    boundaries,
  });
}

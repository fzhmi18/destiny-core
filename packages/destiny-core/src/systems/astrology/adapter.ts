import { DestinyValidationError } from '../../types/errors.js';
import { Body } from 'astronomy-engine';
import { computeGeocentricEclipticCoordinates } from '../../kernel/astronomy-ephemeris.js';
import { getCaelus, getCaelusEmbeddedData, getCaelusEngine } from './peer-caelus.js';
import {
  DEFAULT_ASTROLOGY_PROFILE,
  angularDistance,
  mod360,
  signedAngle,
  type AstrologyRuleProfile,
} from './profile.js';

export const PLANET_BODIES = {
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
export interface AstrologyBody {
  readonly longitude: number;
  readonly longitudeArcseconds: number;
  readonly speed: number;
  readonly retrograde: boolean;
  readonly stationary: boolean;
  readonly sign: number;
  readonly house: number;
  readonly solarCondition: 'cazimi' | 'combust' | 'under_beams' | 'free' | 'sun';
}
export interface AstrologyChart {
  readonly utcMs: number;
  readonly bodies: Readonly<Record<string, AstrologyBody>>;
  readonly angles: {
    readonly asc: number;
    readonly mc: number;
    readonly dsc: number;
    readonly ic: number;
  };
  readonly cusps: readonly number[];
  readonly dayChart: boolean;
  readonly fortune: number;
  readonly requestedHouseSystem: AstrologyRuleProfile['houseSystem'];
  readonly effectiveHouseSystem: AstrologyRuleProfile['houseSystem'];
  readonly warnings: readonly string[];
  readonly profile: AstrologyRuleProfile;
}
export const utcToJd = (utcMs: number) => utcMs / 86400000 + 2440587.5;
export function zodiacShift(utcMs: number, profile: AstrologyRuleProfile): number {
  if (profile.zodiac === 'tropical') return 0;
  return getCaelus().ayanamsa(
    utcToJd(utcMs),
    profile.zodiac === 'sidereal_lahiri' ? 'lahiri' : 'fagan_bradley',
  );
}
export function planetLongitude(
  name: keyof typeof PLANET_BODIES,
  utcMs: number,
  profile: AstrologyRuleProfile = DEFAULT_ASTROLOGY_PROFILE,
): number {
  return mod360(
    computeGeocentricEclipticCoordinates(name, utcMs).longitudeDeg - zodiacShift(utcMs, profile),
  );
}
export function houseOf(longitude: number, cusps: readonly number[]): number {
  for (let i = 0; i < 12; i++) {
    const start = cusps[i] as number;
    const width = mod360((cusps[(i + 1) % 12] as number) - start);
    if (mod360(longitude - start) < width) return i + 1;
  }
  throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid house cusp geometry.');
}
export function computeFortune(asc: number, sun: number, moon: number, dayChart: boolean): number {
  return mod360(asc + (dayChart ? moon - sun : sun - moon));
}
function houseGeometry(utcMs: number, lat: number, lon: number, profile: AstrologyRuleProfile) {
  const [asc, mc, armc, eps] = getCaelus().angles(
    getCaelusEmbeddedData(),
    utcToJd(utcMs),
    lat,
    lon,
  );
  const warnings: string[] = [];
  let effective = profile.houseSystem;
  let cusps: number[];
  try {
    if (Math.abs(lat) >= 90 - (eps * 180) / Math.PI && ['placidus', 'koch'].includes(effective))
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Circumpolar semi-arc');
    cusps = calculateHouses(effective, asc, mc, armc, (lat * Math.PI) / 180, eps);
    if (cusps.some((c) => !Number.isFinite(c)))
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Nonfinite cusp');
  } catch (error) {
    if (!['placidus', 'koch'].includes(effective)) throw error;
    effective = profile.polarFallback;
    warnings.push('POLAR_HOUSE_FALLBACK');
    cusps = calculateHouses(effective, asc, mc, armc, (lat * Math.PI) / 180, eps);
  }
  const shift = zodiacShift(utcMs, profile);
  // Whole sign is aligned to the selected zodiac, not shifted tropical sign boundaries.
  const shiftedCusps =
    effective === 'whole_sign'
      ? Array.from({ length: 12 }, (_, i) =>
          mod360(Math.floor(mod360((asc * 180) / Math.PI - shift) / 30) * 30 + i * 30),
        )
      : cusps.map((c) => mod360((c * 180) / Math.PI - shift));
  return {
    asc: mod360((asc * 180) / Math.PI - shift),
    mc: mod360((mc * 180) / Math.PI - shift),
    cusps: shiftedCusps,
    warnings,
    effective,
  };
}
function calculateHouses(
  system: AstrologyRuleProfile['houseSystem'],
  asc: number,
  mc: number,
  armc: number,
  phi: number,
  eps: number,
): number[] {
  const c = getCaelus();
  switch (system) {
    case 'whole_sign':
      return c.housesWholeSign(asc);
    case 'equal':
      return c.housesEqual(asc);
    case 'porphyry':
      return c.housesPorphyry(asc, mc);
    case 'koch':
      return c.housesKoch(armc, phi, eps);
    case 'placidus':
      return c.housesPlacidus(armc, phi, eps);
  }
}
function solarCondition(name: string, distance: number): AstrologyBody['solarCondition'] {
  if (name === 'sun') return 'sun';
  if (distance <= 17 / 60) return 'cazimi';
  if (distance < 8.5) return 'combust';
  return distance < 17 ? 'under_beams' : 'free';
}
export function computeAstrologyChart(
  utcMs: number,
  latitude: number,
  longitude: number,
  profile: AstrologyRuleProfile = DEFAULT_ASTROLOGY_PROFILE,
): AstrologyChart {
  if (
    ![utcMs, latitude, longitude].every(Number.isFinite) ||
    Math.abs(latitude) >= 90 ||
    Math.abs(longitude) > 180
  )
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid chart time or coordinates.');
  const geometry = houseGeometry(utcMs, latitude, longitude, profile);
  const sun = planetLongitude('sun', utcMs, profile);
  const positions = Object.keys(PLANET_BODIES).map((name) => {
    const planet = name as keyof typeof PLANET_BODIES;
    const position = planetLongitude(planet, utcMs, profile);
    const speed =
      signedAngle(
        planetLongitude(planet, utcMs + 4320000, profile) -
          planetLongitude(planet, utcMs - 4320000, profile),
      ) / 0.1;
    return [name, position, speed] as const;
  });
  const engine = getCaelusEngine();
  for (const [name, id] of [
    ['north_node', profile.nodeMode === 'true' ? 'true_node' : 'mean_node'],
    ['chiron', 'chiron'],
    ['lilith', 'mean_lilith'],
  ] as const) {
    const p = engine.position(id, utcToJd(utcMs));
    positions.push([name, mod360(p.lon - zodiacShift(utcMs, profile)), p.speed]);
  }
  const north = positions.find((p) => p[0] === 'north_node') as readonly [string, number, number];
  positions.push(['south_node', mod360(north[1] + 180), north[2]]);
  const bodies = Object.fromEntries(
    positions.map(([name, position, speed]) => [
      name,
      {
        longitude: position,
        longitudeArcseconds: position * 3600,
        speed,
        retrograde: speed < 0,
        stationary: Math.abs(speed) < profile.stationaryThreshold,
        sign: Math.floor(position / 30),
        house: houseOf(position, geometry.cusps),
        solarCondition: solarCondition(name, angularDistance(position, sun)),
      },
    ]),
  );
  const dayChart = isDayChart(utcMs, latitude, longitude);
  return {
    utcMs,
    bodies,
    angles: {
      asc: geometry.asc,
      mc: geometry.mc,
      dsc: mod360(geometry.asc + 180),
      ic: mod360(geometry.mc + 180),
    },
    cusps: geometry.cusps,
    dayChart,
    fortune: computeFortune(geometry.asc, sun, bodies.moon?.longitude ?? 0, dayChart),
    requestedHouseSystem: profile.houseSystem,
    effectiveHouseSystem: geometry.effective,
    warnings: geometry.warnings,
    profile,
  };
}

function isDayChart(utcMs: number, latitude: number, longitude: number): boolean {
  const engine = getCaelusEngine();
  // Diurnal sect uses the Sun's altitude, including polar day/night.
  const tropicalSun = engine.position('sun', utcToJd(utcMs));
  const [, , armc] = getCaelus().angles(
    getCaelusEmbeddedData(),
    utcToJd(utcMs),
    latitude,
    longitude,
  );
  const rad = Math.PI / 180;
  const altitudeSin =
    Math.sin(latitude * rad) * Math.sin(tropicalSun.dec * rad) +
    Math.cos(latitude * rad) *
      Math.cos(tropicalSun.dec * rad) *
      Math.cos(armc - tropicalSun.ra * rad);
  return altitudeSin >= 0;
}

import { DestinyValidationError } from '../../types/errors.js';
import { getCaelus, getCaelusEngine } from './peer-caelus.js';
import {
  computeAstrologyChart,
  houseOf,
  planetLongitude,
  utcToJd,
  zodiacShift,
  type AstrologyChart,
  type PLANET_BODIES,
} from './adapter.js';
import { angularDistance, mod360, signedAngle } from './profile.js';
const DAY = 86400000;
export interface ExactTransit {
  readonly utcMs: number;
  readonly errorDegrees: number;
  readonly direction: 'direct' | 'retrograde' | 'stationary';
}

/** Scan each monotonic segment, retaining direct/retrograde/direct repetitions. */
export function findExactTransits(
  position: (utcMs: number) => number,
  natalLongitude: number,
  aspect: number,
  startUtcMs: number,
  endUtcMs: number,
  stepDays = 0.25,
): ExactTransit[] {
  validateSearch(natalLongitude, aspect, startUtcMs, endUtcMs, stepDays);
  const targets = [...new Set([mod360(natalLongitude + aspect), mod360(natalLongitude - aspect)])];
  const hits: ExactTransit[] = [];
  for (const target of targets) {
    for (let a = startUtcMs; a < endUtcMs; a += stepDays * DAY) {
      const b = Math.min(a + stepDays * DAY, endUtcMs);
      for (const [lo, hi] of splitAtStation(position, a, b))
        recordCrossing(position, target, lo, hi, hits);
    }
  }
  return hits.sort((a, b) => a.utcMs - b.utcMs);
}
function speedAt(position: (utcMs: number) => number, ms: number): number {
  return signedAngle(samplePosition(position, ms + 60000) - samplePosition(position, ms - 60000));
}
function splitAtStation(
  position: (utcMs: number) => number,
  start: number,
  end: number,
): readonly (readonly [number, number])[] {
  let lo = start,
    hi = end;
  let leftSpeed = speedAt(position, lo);
  if (leftSpeed * speedAt(position, hi) >= 0) return [[start, end]];
  for (let i = 0; i < 40 && hi - lo > 1; i++) {
    const mid = (lo + hi) / 2,
      value = speedAt(position, mid);
    if (leftSpeed * value <= 0) hi = mid;
    else {
      lo = mid;
      leftSpeed = value;
    }
  }
  const station = (lo + hi) / 2;
  return [
    [start, station],
    [station, end],
  ];
}
function recordCrossing(
  position: (utcMs: number) => number,
  target: number,
  start: number,
  end: number,
  hits: ExactTransit[],
): void {
  const fa = signedAngle(samplePosition(position, start) - target),
    fb = signedAngle(samplePosition(position, end) - target);
  const endpoint = Math.abs(fa) < 1e-9 ? start : Math.abs(fb) < 1e-9 ? end : null;
  if (endpoint === null && (fa * fb > 0 || Math.abs(fa - fb) > 180)) return;
  const root = endpoint ?? bisect(position, target, start, end);
  if (hits.some((h) => Math.abs(h.utcMs - root) < 1000)) return;
  const speed = speedAt(position, root);
  hits.push({
    utcMs: root,
    errorDegrees: angularDistance(samplePosition(position, root), target),
    direction: Math.abs(speed) < 1e-10 ? 'stationary' : speed > 0 ? 'direct' : 'retrograde',
  });
}
function validateSearch(
  natalLongitude: number,
  aspect: number,
  start: number,
  end: number,
  stepDays: number,
): void {
  if (
    ![natalLongitude, aspect, start, end, stepDays].every(Number.isFinite) ||
    end <= start ||
    stepDays <= 0 ||
    (end - start) / (stepDays * DAY) > 1000000
  )
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Invalid transit search window or step.',
    );
}
function samplePosition(position: (utcMs: number) => number, utcMs: number): number {
  const value = position(utcMs);
  if (!Number.isFinite(value))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Nonfinite transit ephemeris sample.');
  return value;
}
function bisect(
  position: (utcMs: number) => number,
  target: number,
  start: number,
  end: number,
): number {
  let lo = start,
    hi = end;
  let flo = signedAngle(samplePosition(position, lo) - target);
  if (Math.abs(flo) < 1e-12) return lo;
  for (let i = 0; i < 50 && hi - lo > 1; i++) {
    const mid = (lo + hi) / 2,
      value = signedAngle(samplePosition(position, mid) - target);
    if (Math.abs(value) < 1e-12) return mid;
    if (flo * value <= 0) hi = mid;
    else {
      lo = mid;
      flo = value;
    }
  }
  return (lo + hi) / 2;
}
export function searchPlanetTransits(
  chart: AstrologyChart,
  planet: keyof typeof PLANET_BODIES,
  targetLongitude: number,
  aspect: number,
  start: number,
  end: number,
) {
  return findExactTransits(
    (ms) => planetLongitude(planet, ms, chart.profile),
    targetLongitude,
    aspect,
    start,
    end,
  );
}
export function secondaryProgressions(
  chart: AstrologyChart,
  targetUtcMs: number,
): Readonly<Record<string, number>> {
  const progressed = chart.utcMs + (targetUtcMs - chart.utcMs) / 365.24219;
  const bodies = Object.fromEntries(
    Object.keys(chart.bodies)
      .filter((name) => name !== 'south_node')
      .map((name) => {
        const position = getCaelusEngine().longitude(
          progressionBodyId(name, chart),
          utcToJd(progressed),
        );
        return [name, mod360(position - zodiacShift(progressed, chart.profile))];
      }),
  );
  bodies.south_node = mod360((bodies.north_node as number) + 180);
  return bodies;
}
function progressionBodyId(name: string, chart: AstrologyChart): string {
  if (name === 'north_node') return chart.profile.nodeMode === 'true' ? 'true_node' : 'mean_node';
  return name === 'lilith' ? 'mean_lilith' : name;
}
export function solarArcDirections(
  chart: AstrologyChart,
  targetUtcMs: number,
): Readonly<Record<string, number>> {
  const progressed = chart.utcMs + (targetUtcMs - chart.utcMs) / 365.24219;
  const arc = mod360(
    planetLongitude('sun', progressed, chart.profile) - (chart.bodies.sun?.longitude ?? 0),
  );
  return Object.fromEntries(
    Object.entries(chart.bodies).map(([name, body]) => [name, mod360(body.longitude + arc)]),
  );
}
export function annualProfection(chart: AstrologyChart, completedAge: number) {
  if (!Number.isInteger(completedAge) || completedAge < 0)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Profection age must be completed whole years.',
    );
  const sign = (Math.floor(chart.angles.asc / 30) + completedAge) % 12;
  const rulers = [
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
  ];
  return { house: (completedAge % 12) + 1, sign, lordOfYear: rulers[sign] as string };
}
export function eclipseHouseEvents(chart: AstrologyChart, start: number, end: number) {
  const engine = getCaelusEngine();
  const c = getCaelus();
  const events = [
    ...c.solarEclipses(engine, utcToJd(start), utcToJd(end)).map((e) => ({
      ...e,
      body: 'sun',
      kind: 'solar',
    })),
    ...c.lunarEclipses(engine, utcToJd(start), utcToJd(end)).map((e) => ({
      ...e,
      body: 'moon',
      kind: 'lunar',
    })),
  ];
  return events
    .map((e) => {
      const utcMs = (e.tMax - 2440587.5) * DAY;
      const longitude = planetLongitude(e.body as 'sun' | 'moon', utcMs, chart.profile);
      return {
        utcMs,
        kind: e.kind,
        type: e.type,
        longitude,
        house: houseOf(longitude, chart.cusps),
      };
    })
    .sort((a, b) => a.utcMs - b.utcMs);
}
export function evaluateElection(
  chart: AstrologyChart,
  avoidRetrograde: readonly string[] = ['mercury', 'venus', 'mars'],
) {
  const zodiac =
    chart.profile.zodiac === 'tropical'
      ? 'tropical'
      : chart.profile.zodiac === 'sidereal_lahiri'
        ? 'sidereal:lahiri'
        : 'sidereal:fagan_bradley';
  const moonVoid = getCaelus().voidOfCourse(getCaelusEngine(), utcToJd(chart.utcMs), zodiac);
  const retrogrades = avoidRetrograde.filter((name) => chart.bodies[name]?.retrograde);
  return {
    moonVoid: moonVoid.isVoid,
    retrogrades,
    eligible: !moonVoid.isVoid && retrogrades.length === 0,
  };
}
export function solarReturnTimes(chart: AstrologyChart, start: number, end: number) {
  return searchPlanetTransits(chart, 'sun', chart.bodies.sun?.longitude ?? 0, 0, start, end);
}
export function solarReturnCharts(
  chart: AstrologyChart,
  start: number,
  end: number,
  latitude: number,
  longitude: number,
) {
  return solarReturnTimes(chart, start, end).map((hit) =>
    computeAstrologyChart(hit.utcMs, latitude, longitude, chart.profile),
  );
}
export function majorCycleAlerts(chart: AstrologyChart, start: number, end: number) {
  return (['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'] as const)
    .flatMap((planet) => {
      const natal = chart.bodies[planet]?.longitude;
      if (natal === undefined) return [];
      return [0, 90, 180].flatMap((aspect) =>
        searchPlanetTransits(chart, planet, natal, aspect, start, end).map((hit) => ({
          planet,
          aspect,
          ...hit,
        })),
      );
    })
    .sort((a, b) => a.utcMs - b.utcMs);
}

export type ZodiacSignCode =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces';

export const ZODIAC_SIGNS_12: readonly ZodiacSignCode[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const;

export function normalizeDegrees360(deg: number): number {
  const mod = ((deg % 360) + 360) % 360;
  return Object.is(mod, -0) ? 0 : mod;
}

/** Signed shortest angular difference `toDeg - fromDeg` in `(-180, +180]` */
export function signedAngularDifferenceDeg(fromDeg: number, toDeg: number): number {
  let diff = normalizeDegrees360(toDeg) - normalizeDegrees360(fromDeg);
  if (diff <= -180) {
    diff += 360;
  } else if (diff > 180) {
    diff -= 360;
  }
  return Object.is(diff, -0) ? 0 : diff;
}

/** Unsigned shortest arc distance between two ecliptic longitudes in `[0, 180]` */
export function shortestAngularSeparationDeg(lonA: number, lonB: number): number {
  return Math.abs(signedAngularDifferenceDeg(lonA, lonB));
}

export interface ZodiacPosition {
  readonly longitudeDeg: number;
  readonly signIndex: number;
  readonly signCode: ZodiacSignCode;
  readonly degreeInSign: number;
}

export function eclipticToZodiacPosition(longitudeDeg: number): ZodiacPosition {
  const norm = normalizeDegrees360(longitudeDeg);
  const signIndex = Math.floor(norm / 30) % 12;
  return {
    longitudeDeg: norm,
    signIndex,
    signCode: ZODIAC_SIGNS_12[signIndex] as ZodiacSignCode,
    degreeInSign: norm - signIndex * 30,
  };
}

export type AspectCode =
  'conjunction' | 'semisextile' | 'sextile' | 'square' | 'trine' | 'quincunx' | 'opposition';

export interface AspectDefinition {
  readonly code: AspectCode;
  readonly exactAngleDeg: number;
  readonly defaultMaxOrbDeg: number;
  readonly isMajor: boolean;
}

export const STANDARD_ASPECTS: readonly AspectDefinition[] = [
  { code: 'conjunction', exactAngleDeg: 0, defaultMaxOrbDeg: 8, isMajor: true },
  { code: 'semisextile', exactAngleDeg: 30, defaultMaxOrbDeg: 2, isMajor: false },
  { code: 'sextile', exactAngleDeg: 60, defaultMaxOrbDeg: 6, isMajor: true },
  { code: 'square', exactAngleDeg: 90, defaultMaxOrbDeg: 7, isMajor: true },
  { code: 'trine', exactAngleDeg: 120, defaultMaxOrbDeg: 8, isMajor: true },
  { code: 'quincunx', exactAngleDeg: 150, defaultMaxOrbDeg: 3, isMajor: false },
  { code: 'opposition', exactAngleDeg: 180, defaultMaxOrbDeg: 8, isMajor: true },
] as const;

export type AspectMotionPhase = 'applying' | 'separating' | 'exact_stationary';

export interface DetectedAspect {
  readonly aspectCode: AspectCode;
  readonly exactAngleDeg: number;
  readonly separationDeg: number;
  readonly orbDeg: number;
  readonly tightnessRatio: number;
  readonly motionPhase: AspectMotionPhase;
}

function classifyAspectMotion(
  lonA: number,
  lonB: number,
  speedADegPerDay: number,
  speedBDegPerDay: number,
  exactAngleDeg: number,
  currentOrb: number,
): AspectMotionPhase {
  const dtDays = 1 / 1440; // 1 minute forward differential
  if (Math.abs(speedADegPerDay - speedBDegPerDay) < 1e-7 || currentOrb < 1e-6) {
    return 'exact_stationary';
  }
  const nextSep = shortestAngularSeparationDeg(
    lonA + speedADegPerDay * dtDays,
    lonB + speedBDegPerDay * dtDays,
  );
  const nextOrb = Math.abs(nextSep - exactAngleDeg);
  return nextOrb < currentOrb ? 'applying' : 'separating';
}

/** Detects the closest matching zodiacal aspect between two bodies within configured orbs */
export function detectZodiacAspect(params: {
  readonly longitudeADeg: number;
  readonly longitudeBDeg: number;
  readonly speedADegPerDay?: number;
  readonly speedBDegPerDay?: number;
  readonly includeMinor?: boolean;
  readonly customOrbs?: Partial<Readonly<Record<AspectCode, number>>>;
}): DetectedAspect | null {
  const sep = shortestAngularSeparationDeg(params.longitudeADeg, params.longitudeBDeg);
  const speedA = params.speedADegPerDay ?? 0;
  const speedB = params.speedBDegPerDay ?? 0;

  let best: DetectedAspect | null = null;
  for (const def of STANDARD_ASPECTS) {
    if (!def.isMajor && !params.includeMinor) {
      continue;
    }
    const maxOrb = params.customOrbs?.[def.code] ?? def.defaultMaxOrbDeg;
    const orb = Math.abs(sep - def.exactAngleDeg);
    if (orb <= maxOrb && (!best || orb < best.orbDeg)) {
      best = {
        aspectCode: def.code,
        exactAngleDeg: def.exactAngleDeg,
        separationDeg: sep,
        orbDeg: orb,
        tightnessRatio: maxOrb > 0 ? 1 - orb / maxOrb : 1,
        motionPhase: classifyAspectMotion(
          params.longitudeADeg,
          params.longitudeBDeg,
          speedA,
          speedB,
          def.exactAngleDeg,
          orb,
        ),
      };
    }
  }
  return best;
}

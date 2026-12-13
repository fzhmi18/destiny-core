import { DestinyValidationError } from 'destiny-core/types';
import {
  Body,
  GeoMoonState,
  MakeTime,
  MassProduct,
  RotateState,
  Rotation_EQJ_ECT,
  e_tilt,
} from 'astronomy-engine';
import {
  computeGeocentricEclipticPosition,
  computeGeocentricEclipticCoordinates,
} from 'destiny-core/kernel';
import { normalizeDegrees360 as norm, signedAngularDifferenceDeg } from 'destiny-core/primitives';
import type { QizhengRuleProfile } from './profile.js';
import type { QizhengStar } from './registries/foundation.registry.js';

type Triple = readonly [number, number, number];
const cross = (a: Triple, b: Triple): Triple => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const lon = (x: number, y: number) => norm((Math.atan2(y, x) * 180) / Math.PI);
/** Instantaneous osculating orbit, not an interpolated future apsis event. */
export function lunarOsculatingPoints(utcMs: number) {
  const date = new Date(utcMs);
  const s = RotateState(Rotation_EQJ_ECT(date), GeoMoonState(date));
  const r: Triple = [s.x, s.y, s.z],
    v: Triple = [s.vx, s.vy, s.vz];
  const h = cross(r, v),
    vh = cross(v, h),
    distance = Math.hypot(...r);
  const mu = MassProduct(Body.Earth) + MassProduct(Body.Moon);
  const e = r.map((value, i) => (vh[i] as number) / mu - value / distance);
  return {
    nodeDeg: lon(-h[1], h[0]),
    apogeeDeg: lon(-(e[0] as number), -(e[1] as number)),
    eccentricity: Math.hypot(...e),
    muAu3PerDay2: mu,
    method: 'instantaneous_osculating_geocentric' as const,
  };
}
/** Secular lunar angles in TT centuries; mean ecliptic longitude + engine nutation. */
export function lunarMeanPoints(utcMs: number) {
  const t = MakeTime(new Date(utcMs)),
    T = t.tt / 36525;
  const nutation = e_tilt(t).dpsi / 3600;
  return {
    nodeDeg: norm(
      125.0445479 -
        1934.1362891 * T +
        0.0020754 * T * T +
        (T * T * T) / 467441 -
        T ** 4 / 60616000 +
        nutation,
    ),
    apogeeDeg: norm(
      83.3532465 +
        4069.0137287 * T -
        0.01032 * T * T -
        (T * T * T) / 80053 +
        T ** 4 / 18999000 +
        180 +
        nutation,
    ),
    method: 'secular_lunar_mean_polynomial_TT_plus_nutation' as const,
  };
}
export function computeZiqiLongitude(
  utcMs: number,
  epoch: NonNullable<QizhengRuleProfile['ziqiEpoch']>,
): number {
  const anchor = Date.parse(epoch.anchorUtcIso);
  if (
    !Number.isFinite(utcMs) ||
    !Number.isFinite(anchor) ||
    !Number.isFinite(epoch.periodDays) ||
    epoch.periodDays <= 0
  )
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid Ziqi epoch, UTC or period.');
  return norm(epoch.anchorLongitudeDeg + (((utcMs - anchor) / 86400000) * 360) / epoch.periodDays);
}
function remainderLongitude(
  star: QizhengStar,
  utcMs: number,
  p: QizhengRuleProfile,
): number | null {
  if (star === 'ziqi') return p.ziqiEpoch ? computeZiqiLongitude(utcMs, p.ziqiEpoch) : null;
  if (star === 'yuebei')
    return p.lilithPolicy === 'true_apogee'
      ? lunarOsculatingPoints(utcMs).apogeeDeg
      : lunarMeanPoints(utcMs).apogeeDeg;
  const node =
    p.nodePolicy === 'true_node'
      ? lunarOsculatingPoints(utcMs).nodeDeg
      : lunarMeanPoints(utcMs).nodeDeg;
  return norm(node + (star === 'ketu' ? 180 : 0));
}
export function qizhengLongitude(
  star: QizhengStar,
  utcMs: number,
  p: QizhengRuleProfile,
): number | null {
  if (['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'].includes(star)) {
    const body = star as 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn';
    return norm(
      computeGeocentricEclipticCoordinates(body, utcMs).longitudeDeg - p.siderealOffsetDeg,
    );
  }
  const value = remainderLongitude(star, utcMs, p);
  return value === null ? null : norm(value - p.siderealOffsetDeg);
}
export function qizhengPosition(star: QizhengStar, utcMs: number, p: QizhengRuleProfile) {
  if (['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'].includes(star)) {
    const body = star as 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn';
    const pos = computeGeocentricEclipticPosition(body, utcMs);
    return {
      ...pos,
      longitudeDeg: norm(pos.longitudeDeg - p.siderealOffsetDeg),
      available: true as const,
    };
  }
  const value = remainderLongitude(star, utcMs, p);
  if (value === null)
    return {
      available: false as const,
      longitudeDeg: null,
      speedDegPerDay: null,
      latitudeDeg: null,
    };
  const before = remainderLongitude(star, utcMs - 4320000, p) as number;
  const after = remainderLongitude(star, utcMs + 4320000, p) as number;
  return {
    available: true as const,
    longitudeDeg: norm(value - p.siderealOffsetDeg),
    latitudeDeg: star === 'rahu' || star === 'ketu' ? 0 : null,
    speedDegPerDay: signedAngularDifferenceDeg(before, after) / 0.1,
    frame: 'true_ecliptic_of_date',
    speedMethod: 'centered_0.1_day',
    method:
      star === 'ziqi'
        ? 'configured_linear_epoch'
        : star === 'yuebei'
          ? p.lilithPolicy
          : p.nodePolicy,
  };
}

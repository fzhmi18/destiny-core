import { DestinyValidationError } from 'destiny-core/types';
import { required } from './checked.js';
import type { CanonicalTimeContext } from 'destiny-core/kernel';
import {
  getMansion28,
  normalizeDegrees360 as norm,
  shortestAngularSeparationDeg,
} from 'destiny-core/primitives';
import { qizhengPosition } from './astronomy.js';
import { degreesToDms, locateMansion } from './mansions.js';
import { QizhengRuleProfileSchema } from './profile.js';
import type { QizhengRuleProfile } from './profile.js';
import {
  HUAYAO_ROLES,
  PALACES,
  PALACE_RULERS,
  QIZHENG_STARS,
  STAR_ELEMENTS,
} from './registries/foundation.registry.js';
import type { QizhengStar } from './registries/foundation.registry.js';
import { arrangeQizhengSpirits } from './spirits.js';
import { mansionBaselineAtUtc } from './baselines.js';

const mansionLord = (index: number): QizhengStar => {
  const code = getMansion28(index).luminary;
  return (
    {
      wood: 'jupiter',
      metal: 'venus',
      earth: 'saturn',
      fire: 'mars',
      water: 'mercury',
      sun: 'sun',
      moon: 'moon',
    } as const
  )[code];
};
export function arrangeHuayao(stemIndex: number, p: QizhengRuleProfile) {
  if (!Number.isInteger(stemIndex) || stemIndex < 0 || stemIndex > 9)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid year stem.');
  return HUAYAO_ROLES.map((role, i) => ({
    role,
    star: required(required(p.huayaoTable[stemIndex])[i]),
    stemIndex,
    ruleRef: {
      ruleId: `qizheng.huayao.${role}`,
      canonSourceId: 'guolao_xingzong',
      sectionCode: 'tiangan_huayao_zhengge',
      schoolTag: p.huayaoSource,
    },
  }));
}
export function classifyMotion(
  speed: number,
  solarSeparationDeg: number,
  nominal: number,
  p: QizhengRuleProfile,
) {
  return {
    stationary: Math.abs(speed) <= p.motion.stationaryDegPerDay,
    hiddenBySun: solarSeparationDeg <= p.motion.solarProximityDeg,
    retrograde: speed < -p.motion.stationaryDegPerDay,
    fast: speed > nominal * p.motion.fastRatio,
    slow: speed > p.motion.stationaryDegPerDay && speed <= nominal * p.motion.fastRatio,
    interpretation: 'configured_geometric_speed_flags; solar proximity is not physical occultation',
  };
}
function buildFoundationChart(time: CanonicalTimeContext, raw: QizhengRuleProfile) {
  const parsed = QizhengRuleProfileSchema.parse(raw);
  const p = profileAtTime(parsed, time.utcEpochMs);
  if (!time.hourKnown || !time.pillars.hour)
    throw new DestinyValidationError('ERR_UNKNOWN_HOUR', 'Qizheng requires a known birth hour.');
  if (!time.trueSolarAudit.applied)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Qizheng requires L0 true solar time.',
    );
  const utcMs = time.utcEpochMs,
    sun = qizhengPosition('sun', utcMs, p).longitudeDeg as number;
  const sunSign = Math.floor(sun / 30),
    hourBranch = time.pillars.hour.branchIndex;
  // Sun palace is placed at the birth hour; count forward to Mao (3).
  const lifeBranch = (((10 - sunSign + 3 - hourBranch) % 12) + 12) % 12;
  const lifeSign = (10 - lifeBranch + 12) % 12;
  const lifeLongitudeDeg = norm(lifeSign * 30 + (sun % 30));
  const lifeMansion = p.mansionRegistry ? locateMansion(lifeLongitudeDeg, p.mansionRegistry) : null;
  const stars = positionStars(utcMs, p, lifeSign, sun);
  const moon = required(stars.find((s) => s.star === 'moon'));
  const palaces = PALACES.map((code, index) => {
    const signIndex = (lifeSign - index + 12) % 12;
    const degreeLongitude = norm(signIndex * 30 + (sun % 30));
    const mansion = p.mansionRegistry ? locateMansion(degreeLongitude, p.mansionRegistry) : null;
    return {
      code,
      index,
      signIndex,
      branchIndex: (10 - signIndex + 12) % 12,
      ruler: required(PALACE_RULERS[signIndex]),
      degreeLord: mansion ? mansionLord(mansion.index) : null,
      degreeLongitude,
      occupants: stars.filter((s) => s.palaceIndex === index).map((s) => s.star),
    };
  });
  return {
    utcMs,
    profile: p,
    stars,
    palaces,
    lifeBranch,
    lifeSign,
    lifeLongitudeDeg,
    lifeMansion,
    lifeRuler: required(PALACE_RULERS[lifeSign]),
    degreeRuler: lifeMansion ? mansionLord(lifeMansion.index) : null,
    bodyPalaceIndex: moon.palaceIndex,
    bodyBranchIndex: moon.branchIndex,
    dayBirth: time.diurnal.sunAltitudeDeg >= p.dayAltitudeThresholdDeg,
    sunAltitudeDeg: time.diurnal.sunAltitudeDeg,
    dayAltitudeThresholdDeg: p.dayAltitudeThresholdDeg,
    huayao: arrangeHuayao(time.pillars.year.stemIndex, p),
    lifeDegreeMethod: 'sun_degree_with_L0_hour_branch',
    pendingCollation: [
      ...(!p.mansionRegistry ? ['mansion_boundaries'] : []),
      ...(!p.ziqiEpoch ? ['ziqi_standard_epoch'] : []),
    ],
  };
}
function profileAtTime(p: QizhengRuleProfile, utcMs: number): QizhengRuleProfile {
  const table = p.mansionRegistry;
  return { ...p, mansionRegistry: table ? mansionBaselineAtUtc(table, utcMs) : null };
}
export type QizhengFoundation = ReturnType<typeof buildFoundationChart>;
export function buildQizhengChart(time: CanonicalTimeContext, raw: QizhengRuleProfile) {
  const chart = buildFoundationChart(time, raw);
  return { ...chart, spirits: arrangeQizhengSpirits(chart, time) };
}
export type QizhengChart = ReturnType<typeof buildQizhengChart>;

function positionStars(utcMs: number, p: QizhengRuleProfile, lifeSign: number, sun: number) {
  return QIZHENG_STARS.map((star, i) => {
    const position = qizhengPosition(star, utcMs, p),
      longitudeDeg = position.longitudeDeg;
    const signIndex = longitudeDeg === null ? null : Math.floor(longitudeDeg / 30);
    return {
      star,
      element: STAR_ELEMENTS[star],
      ...position,
      calibrationStatus: position.available
        ? ('computed' as const)
        : ('pending_collation' as const),
      signIndex,
      palaceIndex: signIndex === null ? null : (lifeSign - signIndex + 12) % 12,
      branchIndex: signIndex === null ? null : (10 - signIndex + 12) % 12,
      mansion:
        longitudeDeg === null || !p.mansionRegistry
          ? null
          : locateMansion(longitudeDeg, p.mansionRegistry),
      degreeInSignDms: longitudeDeg === null ? null : degreesToDms(longitudeDeg % 30),
      motion:
        position.speedDegPerDay === null
          ? null
          : classifyMotion(
              position.speedDegPerDay,
              star === 'sun' ? 180 : shortestAngularSeparationDeg(longitudeDeg as number, sun),
              required(p.motion.nominalDegPerDay[i]),
              p,
            ),
    };
  });
}

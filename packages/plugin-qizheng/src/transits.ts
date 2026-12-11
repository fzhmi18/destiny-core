import { resolveAnnualSliceBounds } from 'destiny-core/kernel';
import { shortestAngularSeparationDeg } from 'destiny-core/primitives';
import type { QizhengChart } from './chart.js';
import { arrangeHuayao } from './chart.js';
import { qizhengPosition } from './astronomy.js';
import { buildDongweiLimits, dongweiPositionAtAge } from './limits.js';
import { QIZHENG_STARS } from './registries/foundation.registry.js';
import type { QizhengInput } from './profile.js';
import { searchQizhengYearEvents } from './events.js';

/** Sampling is inspectable and never presented as an exhaustive exact event search. */
export function sampleQizhengTransits(
  chart: QizhengChart,
  input: QizhengInput,
  ianaTimeZone: string,
) {
  if (input.targetTransitYear === undefined) return null;
  const year = input.targetTransitYear;
  const bounds = resolveAnnualSliceBounds(year, 'jieqi', ianaTimeZone);
  const stem = (((year - 4) % 10) + 10) % 10,
    branch = (((year - 4) % 12) + 12) % 12;
  const limits = buildDongweiLimits(chart);
  const samples = Array.from({ length: input.transitSamplesPerYear }, (_, i) => {
    const utcMs =
      bounds.startUtcMs + ((bounds.endUtcMs - bounds.startUtcMs) * i) / input.transitSamplesPerYear;
    const age = (utcMs - chart.utcMs) / (chart.profile.limits.yearDays * 86400000);
    const limit = age >= 0 ? dongweiPositionAtAge(limits.periods, age) : null;
    const positions = QIZHENG_STARS.map((star) => ({
      star,
      ...qizhengPosition(star, utcMs, chart.profile),
    }));
    const contacts = positions.flatMap((s) => {
      if (s.longitudeDeg === null) return [];
      const sep = shortestAngularSeparationDeg(s.longitudeDeg, chart.lifeLongitudeDeg);
      const result: { star: string; kind: string; separationDeg: number; target: string }[] = [];
      if (sep <= chart.profile.geometry.sameDegreeOrbDeg)
        result.push({
          star: s.star,
          kind: 'natal_degree_contact',
          separationDeg: sep,
          target: 'life_degree',
        });
      if (limit) {
        const distance = shortestAngularSeparationDeg(s.longitudeDeg, limit.longitudeDeg);
        if (distance <= chart.profile.geometry.conjunctionOrbDeg)
          result.push({
            star: s.star,
            kind: 'limit_conjunction',
            separationDeg: distance,
            target: 'dongwei_limit',
          });
        if (180 - distance <= chart.profile.geometry.oppositionOrbDeg)
          result.push({
            star: s.star,
            kind: 'limit_opposition',
            separationDeg: distance,
            target: 'dongwei_limit',
          });
      }
      return result;
    });
    return { utcMs, ageYears: age, limit, positions, contacts };
  });
  return {
    year,
    basis: 'jieqi' as const,
    bounds,
    yearStem: stem,
    taisuiBranch: branch,
    huayao: arrangeHuayao(stem, chart.profile),
    samples,
    events: searchQizhengYearEvents(chart, bounds),
    searchMethod: 'uniform_samples_not_exhaustive_event_search',
    maximumUnsampledGapDays:
      (bounds.endUtcMs - bounds.startUtcMs) / 86400000 / input.transitSamplesPerYear,
    xiaoxian: { calibrationStatus: 'pending_collation' as const },
    siderealFramePolicy:
      'uses explicit profile offset/table; caller must supply epoch-appropriate sidereal calibration',
  };
}

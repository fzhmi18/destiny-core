import type { QizhengChart } from './chart.js';
import { qizhengLongitude } from './astronomy.js';
import { searchAngularContacts } from './event-search.js';
import { buildDongweiLimits, dongweiPositionAtAge } from './limits.js';
import { QIZHENG_STARS } from './registries/foundation.registry.js';
import type { QizhengStar } from './registries/foundation.registry.js';
import { classifyQizhengRelation } from './relationships.js';
import { STAR_ELEMENTS } from './registries/foundation.registry.js';

export function searchQizhengYearEvents(
  chart: QizhengChart,
  bounds: { startUtcMs: number; endUtcMs: number },
) {
  const periods = buildDongweiLimits(chart).periods;
  const targets = [
    { kind: 'natal_degree_contact', angle: 0 },
    { kind: 'limit_conjunction', angle: 0 },
    { kind: 'limit_opposition', angle: 180 },
  ] as const;
  const longitudes = new Map<string, number | null>();
  const longitudeAt = (star: QizhengStar, utcMs: number) => {
    const key = `${star}:${utcMs}`;
    if (!longitudes.has(key)) longitudes.set(key, qizhengLongitude(star, utcMs, chart.profile));
    return longitudes.get(key) ?? null;
  };
  return QIZHENG_STARS.flatMap((star) =>
    targets.flatMap((target) => {
      const residual = (utcMs: number) => {
        const longitude = longitudeAt(star, utcMs);
        if (longitude === null) return null;
        const age = (utcMs - chart.utcMs) / (86400000 * chart.profile.limits.yearDays);
        const limit = age >= 0 ? dongweiPositionAtAge(periods, age) : null;
        const reference =
          target.kind === 'natal_degree_contact' ? chart.lifeLongitudeDeg : limit?.longitudeDeg;
        return reference === undefined ? null : longitude - reference - target.angle;
      };
      const roots = searchAngularContacts({ ...bounds, ...chart.profile.transitSearch, residual });
      return roots.map((utcMs) => ({
        utcMs,
        star,
        kind: target.kind,
        longitudeDeg: longitudeAt(star, utcMs),
        calibrationStatus: target.kind === 'natal_degree_contact' ? 'computed' : 'custom',
        relation: relationToRuler(star, chart),
        rootToleranceSeconds: chart.profile.transitSearch.toleranceSeconds,
        searchBoundary: 'bracketed_roots_only; grazing contacts inside one step may be missed',
      }));
    }),
  ).sort(
    (a, b) => a.utcMs - b.utcMs || a.star.localeCompare(b.star) || a.kind.localeCompare(b.kind),
  );
}
function relationToRuler(star: QizhengStar, chart: QizhengChart) {
  const core = chart.degreeRuler ?? chart.lifeRuler;
  return {
    core,
    degreeRulerAvailable: chart.degreeRuler !== null,
    source: star,
    ...classifyQizhengRelation(STAR_ELEMENTS[star], STAR_ELEMENTS[core]),
  };
}

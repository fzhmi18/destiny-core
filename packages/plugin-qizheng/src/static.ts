import { required } from './checked.js';
import type { QizhengChart } from './chart.js';
import type { QizhengRelationships } from './relationships.js';
import type { ThemeDomain } from 'destiny-core/types';
const DIMENSIONS: readonly { id: string; palaces: readonly number[]; theme: ThemeDomain }[] = [
  { id: 'temperament', palaces: [0], theme: 'vitality_self' },
  { id: 'career', palaces: [9], theme: 'career_authority' },
  { id: 'resources_property', palaces: [1, 3], theme: 'wealth_resource' },
  { id: 'union_children', palaces: [6, 4], theme: 'relationship_union' },
  { id: 'constitution', palaces: [7], theme: 'risk_challenge' },
  { id: 'fortune_mobility', palaces: [10, 8], theme: 'mobility_change' },
];
export function diagnoseQizheng(chart: QizhengChart, relations: QizhengRelationships) {
  return DIMENSIONS.map((d) => ({
    ...d,
    confidence: 'heuristic' as const,
    factors: d.palaces.map((index) => {
      const palace = required(chart.palaces[index]);
      return {
        ...palace,
        palaceRulerPosition: required(chart.stars.find((s) => s.star === palace.ruler)),
        degreeRulerPosition: palace.degreeLord
          ? (chart.stars.find((s) => s.star === palace.degreeLord) ?? null)
          : null,
        occupantRelations: relations.matrix.filter((r) => palace.occupants.includes(r.source)),
        dignity: relations.dignity.filter((x) => palace.occupants.includes(x.star)),
      };
    }),
    medicalDisclaimer:
      d.id === 'constitution'
        ? 'Cultural structural interpretation only. Not medical diagnosis, prognosis or treatment. Consult a qualified clinician for health concerns.'
        : null,
    calibrationStatus: chart.degreeRuler
      ? ('structural_only' as const)
      : ('pending_collation' as const),
  }));
}

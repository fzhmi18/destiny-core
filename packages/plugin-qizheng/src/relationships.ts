import { required } from './checked.js';
import {
  getWuxingInteraction,
  wuxingControls,
  wuxingGenerates,
  shortestAngularSeparationDeg,
} from 'destiny-core/primitives';
import type { Wuxing } from 'destiny-core/primitives';
import type { QizhengChart } from './chart.js';
import { REMAINDER_MASTERS, STAR_ELEMENTS } from './registries/foundation.registry.js';
import { evaluateConfiguredDignities } from './dignities.js';

/** Labels are non-exclusive: a useful wealth star can also harm the benefactor. */
export function classifyQizhengRelation(source: Wuxing, core: Wuxing) {
  const labels: ('en' | 'yong' | 'chou' | 'nan' | 'idle')[] = [];
  if (wuxingGenerates(source) === core) labels.push('en');
  if (source === core || wuxingControls(core) === source) labels.push('yong');
  if (wuxingControls(source) === core) labels.push('chou', 'nan');
  const benefactor = (['wood', 'fire', 'earth', 'metal', 'water'] as const).find(
    (e) => wuxingGenerates(e) === core,
  );
  if (wuxingControls(source) === required(benefactor)) labels.push('nan');
  if (!labels.length) labels.push('idle');
  return { labels, interaction: getWuxingInteraction(source, core), benefactor };
}
export function evaluateQizhengRelationships(chart: QizhengChart) {
  const anchors = [
    { role: 'palace_ruler', star: chart.lifeRuler },
    ...(chart.degreeRuler ? [{ role: 'degree_ruler', star: chart.degreeRuler }] : []),
  ];
  const matrix = anchors.flatMap((anchor) =>
    chart.stars.map((s) => ({
      source: s.star,
      target: anchor.star,
      anchor: anchor.role,
      ...classifyQizhengRelation(s.element, STAR_ELEMENTS[anchor.star]),
    })),
  );
  const geometry = chart.stars.flatMap((a, i) =>
    chart.stars.slice(i + 1).flatMap((b) => {
      if (a.longitudeDeg === null || b.longitudeDeg === null) return [];
      const separationDeg = shortestAngularSeparationDeg(a.longitudeDeg, b.longitudeDeg);
      const g = chart.profile.geometry,
        relations: string[] = [];
      if (separationDeg <= g.conjunctionOrbDeg) relations.push('conjunction');
      if (180 - separationDeg <= g.oppositionOrbDeg) relations.push('opposition');
      if (Math.abs(separationDeg - 120) <= g.trineOrbDeg) relations.push('trine');
      if (a.mansion && a.mansion.code === b.mansion?.code && separationDeg <= g.sameDegreeOrbDeg)
        relations.push('dingdu');
      if (a.palaceIndex === b.palaceIndex) relations.push('same_palace');
      return relations.map((relation) => ({
        source: a.star,
        target: b.star,
        relation,
        separationDeg,
      }));
    }),
  );
  const dignity = chart.stars.map((s) => ({
    star: s.star,
    ownPalace:
      s.signIndex !== null &&
      chart.palaces.find((p) => p.signIndex === s.signIndex)?.ruler === s.star,
    temple:
      evaluateConfiguredDignities(chart, s).states.find((d) => d.state === 'rumiao')?.matched ??
      false,
    exaltedMansion: s.mansion ? getMansionLord(s.mansion.lord) === s.star : null,
    sect: s.star === 'sun' ? chart.dayBirth : s.star === 'moon' ? !chart.dayBirth : null,
    additionalStates: 'registered_passage_audit' as const,
    configured: evaluateConfiguredDignities(chart, s),
  }));
  const remainderEncounters = REMAINDER_MASTERS.map(([master, remainder]) => ({
    master,
    remainder,
    conjunct: geometry.some(
      (g) => g.source === master && g.target === remainder && g.relation === 'conjunction',
    ),
    status: 'structural_only' as const,
    imbalanceVerdict: 'pending_collation' as const,
  }));
  return {
    matrix,
    geometry,
    dignity,
    remainderEncounters,
    pendingCollation: ['tongluo_definition', 'remainder_imbalance_thresholds'],
  };
}
function getMansionLord(luminary: string) {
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
  )[luminary as 'wood'];
}
export type QizhengRelationships = ReturnType<typeof evaluateQizhengRelationships>;

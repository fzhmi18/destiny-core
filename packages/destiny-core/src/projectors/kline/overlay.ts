import type { DestinyGraph } from '../../graph/types.js';
import type {
  B3RelationsZuogongPayload,
  FourDimensionLuckScores,
  evaluateAnnualDynamicLuck,
} from '../../systems/bazi/index.js';
import type { ThemeDomain } from '../../types/index.js';
import type { Wuxing } from '../../primitives/index.js';

/** Projection policy: one theme unit contributes at most ten score points. */
export function overlayThemeShift(graph: DestinyGraph, theme: ThemeDomain): number {
  const base = graph.overlayBindings?.[0]?.baseThemeWeights;
  return base ? Math.tanh(graph.themeWeights[theme] - base[theme]) * 10 : 0;
}

export function effectiveRelations(
  graph: DestinyGraph,
  b3: B3RelationsZuogongPayload,
): B3RelationsZuogongPayload {
  if (graph.overlayHitTrace.length === 0) return b3;
  const edges = new Map(graph.edges.map((e) => [e.edgeId, e]));
  return {
    ...b3,
    relations: b3.relations.map((r) => ({ ...r, state: edges.get(r.edgeId)?.state ?? r.state })),
  };
}

/** Only state changes contribute: untouched natal scores remain byte-for-byte stable. */
export function overlayRelationShift(graph: DestinyGraph): number {
  if (graph.overlayHitTrace.length === 0) return 0;
  const payload = graph.nodes.find((n) => n.nodeId === 'bazi:b3:relations_zuogong')?.payload;
  if (!payload) return 0;
  const b3 = payload as unknown as B3RelationsZuogongPayload;
  const effective = effectiveRelations(graph, b3);
  return effective.relations.reduce((sum, r, i) => {
    const original = b3.relations[i];
    if (!original || (original.state === 'ACTIVE') === (r.state === 'ACTIVE')) return sum;
    const polarity = /CHONG|XING|HAI|PO/u.test(r.relationType) ? -1 : 1;
    return sum + polarity * (r.state === 'ACTIVE' ? 4 : -4);
  }, 0);
}

export const clampOverlayScore = (score: number): number =>
  Number(Math.max(0, Math.min(100, score)).toFixed(2));

export function overlayDomainShifts(graph: DestinyGraph): FourDimensionLuckScores {
  const relation = overlayRelationShift(graph);
  return {
    career: relation + overlayThemeShift(graph, 'career_authority'),
    wealth: relation + overlayThemeShift(graph, 'wealth_resource'),
    relationship: relation + overlayThemeShift(graph, 'relationship_union'),
    vitality: relation + overlayThemeShift(graph, 'vitality_self'),
  };
}

/** Explicit heuristic correspondence; B6 clinical/taboo boundaries and primary anchor stay authoritative. */
const ELEMENT_THEMES: Readonly<Record<Wuxing, ThemeDomain>> = {
  wood: 'intellect_creativity',
  fire: 'career_authority',
  earth: 'vitality_self',
  metal: 'wealth_resource',
  water: 'mobility_change',
};
export function overlayElementShift(graph: DestinyGraph, element: Wuxing): number {
  return overlayThemeShift(graph, ELEMENT_THEMES[element]);
}

export function applyAnnualOverlay(
  graph: DestinyGraph,
  ev: ReturnType<typeof evaluateAnnualDynamicLuck>,
): ReturnType<typeof evaluateAnnualDynamicLuck> {
  const shifts = overlayDomainShifts(graph);
  if (Object.values(shifts).every((v) => v === 0)) return ev;
  const average = Object.values(shifts).reduce((s, v) => s + v, 0) / 4;
  return {
    ...ev,
    compositeScore: clampOverlayScore(ev.compositeScore + average),
    domainScores: {
      career: clampOverlayScore(ev.domainScores.career + shifts.career),
      wealth: clampOverlayScore(ev.domainScores.wealth + shifts.wealth),
      relationship: clampOverlayScore(ev.domainScores.relationship + shifts.relationship),
      vitality: clampOverlayScore(ev.domainScores.vitality + shifts.vitality),
    },
    monthlyPoints: ev.monthlyPoints.map((m) => ({
      ...m,
      score: clampOverlayScore(m.score + average),
    })),
  };
}

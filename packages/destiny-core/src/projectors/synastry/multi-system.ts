import { DestinyValidationError } from '../../types/errors.js';
import type { DestinyGraph } from '../../graph/types.js';
import { ziweiPairFlying, type ZiweiPairChart } from '../../systems/ziwei/dynamic.js';
import type { ZiweiRuleProfile } from '../../systems/ziwei/profile.js';
import type { AstrologyChart } from '../../systems/astrology/adapter.js';
import { astrologySynastry } from '../../systems/astrology/relationships.js';
import type { AstrologyRuleProfile } from '../../systems/astrology/profile.js';
import { projectBaziSynastry, type SynastryModelMode } from './index.js';

export function projectMultiSystemSynastry(
  a: DestinyGraph,
  b: DestinyGraph,
  mode: SynastryModelMode = 'romance',
) {
  const ziweiA = a.nodes.find((n) => n.nodeId === 'ziwei:z3:profile');
  const ziweiB = b.nodes.find((n) => n.nodeId === 'ziwei:z3:profile');
  const astroA = a.nodes.find((n) => n.nodeId === 'astrology:a1:chart');
  const astroB = b.nodes.find((n) => n.nodeId === 'astrology:a1:chart');
  const bazi =
    a.activeSystems.includes('bazi') && b.activeSystems.includes('bazi')
      ? projectBaziSynastry(a, b, { mode })
      : null;
  const ziwei =
    ziweiA && ziweiB
      ? ziweiPairFlying(
          frozenZiweiChart(a),
          frozenZiweiChart(b),
          ziweiA.payload as unknown as ZiweiRuleProfile,
          mode,
          ziweiB.payload as unknown as ZiweiRuleProfile,
        )
      : null;
  const astrology =
    astroA && astroB ? astrologySynastry(frozenAstrologyChart(a), frozenAstrologyChart(b)) : null;
  return {
    leftGraphHash: a.graphHash,
    rightGraphHash: b.graphHash,
    mode,
    bazi,
    ziwei,
    astrology,
    confidence: 'heuristic' as const,
  };
}
function frozenZiweiChart(graph: DestinyGraph): ZiweiPairChart {
  const stars = graph.nodes.filter((n) => n.kind === 'ziwei_star' && !n.payload.borrowed);
  return {
    palaces: graph.nodes
      .filter((n) => n.kind === 'ziwei_palace')
      .sort((a, b) => Number(a.payload.index) - Number(b.payload.index))
      .map((n) => ({
        index: Number(n.payload.index),
        name: String(n.payload.name),
        heavenlyStem: String(n.payload.stem),
        majorStars: stars
          .filter(
            (s) => s.payload.palaceIndex === n.payload.index && s.payload.category === 'major',
          )
          .map((s) => ({ name: String(s.payload.name) })),
        minorStars: stars
          .filter(
            (s) => s.payload.palaceIndex === n.payload.index && s.payload.category === 'minor',
          )
          .map((s) => ({ name: String(s.payload.name) })),
      })),
  };
}
function frozenAstrologyChart(
  graph: DestinyGraph,
): Pick<AstrologyChart, 'bodies' | 'angles' | 'profile'> {
  const chart = graph.nodes.find((n) => n.nodeId === 'astrology:a1:chart');
  if (!chart)
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      'Astrology graph is missing its natal chart.',
    );
  const bodyOrder = [
    'sun',
    'moon',
    'mercury',
    'venus',
    'mars',
    'jupiter',
    'saturn',
    'uranus',
    'neptune',
    'pluto',
    'north_node',
    'chiron',
    'lilith',
    'south_node',
  ];
  return {
    bodies: Object.fromEntries(
      graph.nodes
        .filter((n) => n.kind === 'astrology_body')
        .sort(
          (a, b) =>
            bodyOrder.indexOf(String(a.payload.name)) - bodyOrder.indexOf(String(b.payload.name)),
        )
        .map((n) => [String(n.payload.name), n.payload]),
    ) as unknown as AstrologyChart['bodies'],
    angles: chart.payload.angles as AstrologyChart['angles'],
    profile: chart.payload.profile as AstrologyRuleProfile,
  };
}
export const SynastryProjector = { project: projectMultiSystemSynastry } as const;

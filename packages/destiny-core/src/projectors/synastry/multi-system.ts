import type { DestinyGraph } from '../../graph/types.js';
import { adaptIztro } from '../../systems/ziwei/adapter.js';
import { ziweiPairFlying } from '../../systems/ziwei/dynamic.js';
import type { ZiweiRuleProfile } from '../../systems/ziwei/profile.js';
import { computeAstrologyChart } from '../../systems/astrology/adapter.js';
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
          adaptIztro(
            a.timeContext,
            extractGender(a),
            ziweiA.payload as unknown as ZiweiRuleProfile,
          ),
          adaptIztro(
            b.timeContext,
            extractGender(b),
            ziweiB.payload as unknown as ZiweiRuleProfile,
          ),
          ziweiA.payload as unknown as ZiweiRuleProfile,
          mode,
          ziweiB.payload as unknown as ZiweiRuleProfile,
        )
      : null;
  const astrology =
    astroA && astroB
      ? astrologySynastry(
          computeAstrologyChart(
            a.timeContext.utcEpochMs,
            a.timeContext.observer.latitudeDeg,
            a.timeContext.observer.longitudeDeg,
            astroA.payload.profile as AstrologyRuleProfile,
          ),
          computeAstrologyChart(
            b.timeContext.utcEpochMs,
            b.timeContext.observer.latitudeDeg,
            b.timeContext.observer.longitudeDeg,
            astroB.payload.profile as AstrologyRuleProfile,
          ),
        )
      : null;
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
function extractGender(graph: DestinyGraph): 'male' | 'female' {
  const gender = graph.nodes.find((n) => n.nodeId === 'ziwei:z1:topology')?.payload.gender;
  if (gender === 'female' || gender === '女') return 'female';
  if (gender === 'male' || gender === '男') return 'male';
  throw new RangeError('Ziwei graph is missing natal gender.');
}
export const SynastryProjector = { project: projectMultiSystemSynastry } as const;

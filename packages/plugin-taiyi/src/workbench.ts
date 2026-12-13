import { DestinyValidationError } from 'destiny-core/types';
import { EvidencePacker, verifyAiClaims } from 'destiny-core';
import { diffDestinyGraphs, executeDestinyDag } from 'destiny-core/graph';
import type { DestinyGraph } from 'destiny-core/graph';
import type { CanonicalTimeInput } from 'destiny-core/kernel';
import type { TaiyiRuleProfile } from './profile.js';
import { taiyiPlugin } from './plugin.js';

export function createTaiyiWorkbench(graph: DestinyGraph) {
  const payload = (id: string) => {
    const found = graph.nodes.find((n) => n.nodeId === `taiyi:${id}`);
    if (!found)
      throw new DestinyValidationError('ERR_MISSING_EVIDENCE', `Missing Taiyi node ${id}.`);
    return found.payload;
  };
  return {
    foundation: payload('TY1'),
    threeCounts: payload('TY2'),
    diagnosis: payload('TY3'),
    audit: payload('TY4'),
    evidence: EvidencePacker.pack(graph, ['taiyi:TY4']),
    signature: graph.ragSignature,
    verify: (claims: Parameters<typeof verifyAiClaims>[1]) => verifyAiClaims(graph, claims),
  };
}
export function compareTaiyiProfiles(params: {
  readonly time: CanonicalTimeInput;
  readonly left: TaiyiRuleProfile;
  readonly right: TaiyiRuleProfile;
}) {
  const common = { time: params.time, plugins: [taiyiPlugin], seed: 'taiyi:profile-diff' };
  const leftGraph = executeDestinyDag({ ...common, systemOptions: { taiyi: params.left } });
  const rightGraph = executeDestinyDag({ ...common, systemOptions: { taiyi: params.right } });
  return { leftGraph, rightGraph, diff: diffDestinyGraphs(leftGraph, rightGraph) };
}

import { DestinyValidationError } from 'destiny-core/types';
import { diffDestinyGraphs, executeDestinyDag } from 'destiny-core/graph';
import type { DestinyGraph } from 'destiny-core/graph';
import { EvidencePacker, verifyAiClaims } from 'destiny-core';
import type { CanonicalTimeInput } from 'destiny-core/kernel';
import type { QuestionDomain } from 'destiny-core/types';
import { liurenPlugin } from './plugin.js';
import type { LiurenRuleProfile } from './profile.js';

export function createLiurenWorkbench(graph: DestinyGraph) {
  if (!graph.nodes.some((n) => n.nodeId === 'liuren:LR4'))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Graph contains no Liuren workbench.');
  return {
    foundation: graph.nodes.find((n) => n.nodeId === 'liuren:LR1')?.payload,
    rules: graph.nodes.find((n) => n.nodeId === 'liuren:LR2')?.payload,
    relationships: graph.nodes.find((n) => n.nodeId === 'liuren:LR3')?.payload,
    evidence: EvidencePacker.pack(graph, [
      'liuren:LR4',
      ...graph.edges.filter((e) => e.systemId === 'liuren').map((e) => e.edgeId),
    ]),
    signature: graph.ragSignature,
    verify: (claims: Parameters<typeof verifyAiClaims>[1]) => verifyAiClaims(graph, claims),
  };
}
export function compareLiurenProfiles(params: {
  readonly time: CanonicalTimeInput;
  readonly questionDomain: QuestionDomain;
  readonly input?: unknown;
  readonly left: LiurenRuleProfile;
  readonly right: LiurenRuleProfile;
  readonly seed?: string;
}) {
  const shared = {
    time: params.time,
    questionDomain: params.questionDomain,
    plugins: [liurenPlugin],
    systemInputs: { liuren: params.input ?? {} },
    seed: params.seed ?? 'liuren:profile-comparison',
  };
  const leftGraph = executeDestinyDag({ ...shared, systemOptions: { liuren: params.left } });
  const rightGraph = executeDestinyDag({ ...shared, systemOptions: { liuren: params.right } });
  return { leftGraph, rightGraph, diff: diffDestinyGraphs(leftGraph, rightGraph) };
}

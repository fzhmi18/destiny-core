import { DestinyValidationError } from '../types/errors.js';
import type { DestinyGraph, GraphEdge, GraphNode } from '../graph/types.js';
import { hashCanonical } from '../kernel/index.js';

export interface EvidencePack {
  readonly schemaVersion: '1.0';
  readonly graphHash: string;
  readonly packHash: string;
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
  readonly profileId: string;
  readonly profileVersion: string;
  readonly limitations: DestinyGraph['observabilityLimitations'];
}

/** Dependency closure includes edge endpoints and participants, with deterministic order. */
export function packEvidence(graph: DestinyGraph, evidenceIds: readonly string[]): EvidencePack {
  const nodes = new Map(graph.nodes.map((node) => [node.nodeId, node]));
  const edges = new Map(graph.edges.map((edge) => [edge.edgeId, edge]));
  const includedNodes = new Set<string>();
  const includedEdges = new Set<string>();
  const queue = [...evidenceIds];
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i] as string;
    if (includedNodes.has(id) || includedEdges.has(id)) continue;
    const node = nodes.get(id);
    if (node) {
      includedNodes.add(id);
      queue.push(...node.dependsOn);
      continue;
    }
    const edge = edges.get(id);
    if (!edge)
      throw new DestinyValidationError('ERR_MISSING_EVIDENCE', `Unknown evidence ID: ${id}`);
    includedEdges.add(id);
    queue.push(edge.sourceNodeId, edge.targetNodeId, ...edge.participantNodeIds);
  }
  const data = {
    schemaVersion: '1.0' as const,
    graphHash: graph.graphHash,
    profileId: graph.profileId,
    profileVersion: graph.profileVersion,
    nodes: [...includedNodes].sort().map((id) => nodes.get(id) as GraphNode),
    edges: [...includedEdges].sort().map((id) => edges.get(id) as GraphEdge),
    limitations: graph.observabilityLimitations,
  };
  return { ...data, packHash: hashCanonical(data) };
}

export const EvidencePacker = { pack: packEvidence } as const;

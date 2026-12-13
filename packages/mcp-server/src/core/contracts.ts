import type { DestinyGraph, ObservabilityLimitation } from 'destiny-core';
export type EnvelopeLimitation = Pick<ObservabilityLimitation, 'severity' | 'clauseKey'> & {
  readonly code: string;
};
export type Envelope =
  | {
      ok: true;
      tool: string;
      schemaVersion: '1.0';
      graphHash?: string;
      ruleProfile?: unknown;
      data: unknown;
      observabilityLimitations: readonly EnvelopeLimitation[];
      warnings: string[];
    }
  | { ok: false; tool: string; error: { code: string; message: string; details?: unknown } };
export class GraphCache {
  private readonly entries = new Map<string, DestinyGraph>();
  constructor(readonly capacity = 64) {
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 64)
      throw new RangeError('Cache capacity must be 1..64');
  }
  get(hash: string): DestinyGraph {
    const graph = this.entries.get(hash);
    if (!graph)
      throw Object.assign(
        new Error('Graph expired or belongs to another connection; resubmit natal input.'),
        { code: 'ERR_GRAPH_CACHE_MISS' },
      );
    this.entries.delete(hash);
    this.entries.set(hash, graph);
    return graph;
  }
  put(graph: DestinyGraph): void {
    this.entries.delete(graph.graphHash);
    this.entries.set(graph.graphHash, graph);
    while (this.entries.size > this.capacity) {
      const first = this.entries.keys().next().value;
      if (first !== undefined) this.entries.delete(first);
    }
  }
}

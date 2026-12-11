import { describe, expect, it } from 'vitest';
import {
  executeDestinyDag,
  serializeDestinyGraph,
  verifyAiClaims,
  packEvidence,
} from '../src/index.js';

const time = {
  localIso: '2000-01-01T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31,
  longitudeDeg: 121,
};
describe('L5 graph-grounded verification', () => {
  it('binds a nonserializable query method without changing graph JSON', () => {
    const graph = executeDestinyDag({ time });
    expect(graph.query({ kind: 'has_node', nodeId: 'kernel:time:canonical' }).matched).toBe(true);
    expect(serializeDestinyGraph(graph)).not.toContain('"query"');
  });
  it('does not verify unsupported prose or inflate evidence confidence', () => {
    const graph = executeDestinyDag({ time });
    expect(verifyAiClaims(graph, 'You will become rich.')[0]?.verified).toBe(false);
    expect(
      verifyAiClaims(graph, [
        { claimId: 'missing', assertionPredicate: { kind: 'has_node', nodeId: 'fake' } },
      ])[0]?.verified,
    ).toBe(false);
  });
  it('packs only evidence and its dependency closure with provenance', () => {
    const graph = executeDestinyDag({ time });
    const pack = packEvidence(graph, ['kernel:time:canonical']);
    expect(pack.graphHash).toBe(graph.graphHash);
    expect(pack.nodes.map((n) => n.nodeId)).toEqual(['kernel:time:canonical']);
    expect(() => packEvidence(graph, ['missing'])).toThrow();
  });
});

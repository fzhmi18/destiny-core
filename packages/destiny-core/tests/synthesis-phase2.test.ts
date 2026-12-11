import { describe, expect, it } from 'vitest';
import { synthesizeEvidence } from '../src/synthesis/index.js';
import type { LifeDomainEvidence } from '../src/synthesis/index.js';
const signal = (
  id: string,
  systemId: 'bazi' | 'ziwei',
  polarity: 'support' | 'challenge',
  start: number,
  end: number,
): LifeDomainEvidence => ({
  id,
  systemId,
  domain: 'wealth_resource',
  polarity,
  facet: 'liquidity',
  nodeIds: [id],
  temporal: {
    sliceId: id,
    systemId,
    basis: 'gregorian',
    explicitBounds: { startUtcMs: start, endUtcMs: end },
  },
});
describe('L3 interval-qualified synthesis', () => {
  it('retains opposing evidence as conflicts without averaging', () => {
    const result = synthesizeEvidence([
      signal('a', 'bazi', 'support', 0, 10),
      signal('b', 'ziwei', 'challenge', 5, 20),
    ]);
    expect(result.relations[0]?.relationType).toBe('CONFLICTS_WITH');
    expect(result.relations[0]?.intersection).toEqual({ startUtcMs: 5, endUtcMs: 10 });
    expect(result.evidence).toHaveLength(2);
  });
  it('never corroborates disjoint real time intervals or mixes static with dynamic', () => {
    expect(
      synthesizeEvidence([
        signal('a', 'bazi', 'support', 0, 10),
        signal('b', 'ziwei', 'support', 10, 20),
      ]).relations,
    ).toHaveLength(0);
    const a = signal('a', 'bazi', 'support', 0, 10);
    const { temporal: _temporal, ...staticEvidence } = a;
    expect(
      synthesizeEvidence([staticEvidence, signal('b', 'ziwei', 'support', 5, 20)]).relations,
    ).toHaveLength(0);
  });
});

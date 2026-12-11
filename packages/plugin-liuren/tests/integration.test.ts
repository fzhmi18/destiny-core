import { describe, expect, it } from 'vitest';
import {
  executeDestinyDag,
  runInvariantChecks,
  verifyAiClaims,
  EvidencePacker,
} from 'destiny-core';
import {
  liurenPlugin,
  createLiurenWorkbench,
  compareLiurenProfiles,
  DEFAULT_LIUREN_PROFILE,
} from '../src/index.js';

const time = {
  localIso: '2024-08-12T10:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.2304,
  longitudeDeg: 121.4737,
};
describe('Liuren LR1-LR4 integration', () => {
  it('carries casting context through the real plugin and retains evidence in the graph', () => {
    const graph = executeDestinyDag({
      time,
      questionDomain: 'general_inquiry',
      plugins: [liurenPlugin],
      systemInputs: {
        liuren: {
          castingContext: { repeatedQuestion: true, auspiciousSignsObserved: true },
        },
      },
    });
    const hit = graph.nodes.find((n) => n.nodeId === 'liuren.bifa.099');
    expect(hit?.payload).toMatchObject({
      'context.repeatedQuestion': true,
      'context.auspiciousSignsObserved': true,
      matched: true,
    });
    expect(runInvariantChecks(graph, { plugins: [liurenPlugin] }).passed).toBe(true);
  });
  it('mounts real nodes, passes L5, packs dependency closure and verifies facts', () => {
    const graph = executeDestinyDag({
      time,
      questionDomain: 'wealth_investment',
      plugins: [liurenPlugin],
      systemInputs: {
        liuren: {
          timingHorizonDays: 12,
          participant: { birthYearGanzhiIndex: 0, gender: 'male', nominalAge: 1 },
        },
      },
    });
    expect(
      ['LR1', 'LR2', 'LR3', 'LR4'].every((id) =>
        graph.nodes.some((n) => n.nodeId === `liuren:${id}`),
      ),
    ).toBe(true);
    expect(runInvariantChecks(graph, { plugins: [liurenPlugin] }).violations).toEqual([]);
    const pack = EvidencePacker.pack(graph, [
      'liuren:LR4',
      ...graph.edges.filter((e) => e.systemId === 'liuren').map((e) => e.edgeId),
    ]);
    expect(pack.nodes.some((n) => n.nodeId === 'kernel:time:canonical')).toBe(true);
    expect(pack.edges).toHaveLength(42);
    expect(
      verifyAiClaims(graph, [
        { claimId: 'real', assertionPredicate: { kind: 'has_node', nodeId: 'liuren:LR1' } },
      ])[0]?.verified,
    ).toBe(true);
    const bench = createLiurenWorkbench(graph);
    expect(bench.signature.discreteTokens.some((t) => t.startsWith('liuren:method:'))).toBe(true);
    expect(bench.evidence.packHash).toBe(pack.packHash);
    const checked = bench.verify([
      {
        claimId: 'clock',
        assertionPredicate: {
          kind: 'node_field_equals',
          nodeId: 'liuren:LR1',
          field: 'casting.hourBranch',
          expected: graph.timeContext.pillars.hour?.branchIndex ?? -1,
        },
      },
      {
        claimId: 'wrong_clock',
        assertionPredicate: {
          kind: 'node_field_equals',
          nodeId: 'liuren:LR1',
          field: 'casting.hourBranch',
          expected: -1,
        },
      },
      {
        claimId: 'inflated',
        assertionPredicate: { kind: 'has_node', nodeId: 'liuren:LR3' },
        claimedConfidence: 'exact',
      },
    ]);
    expect(checked.map((r) => r.verified)).toEqual([true, false, false]);
  });
  it('compares school profiles through the actual graph diff protocol', () => {
    const result = compareLiurenProfiles({
      time,
      questionDomain: 'general_inquiry',
      input: { timingHorizonDays: 1 },
      left: DEFAULT_LIUREN_PROFILE,
      right: { ...DEFAULT_LIUREN_PROFILE, noblemanSong: 'jia_yang_wu_geng_niu' },
    });
    expect(result.diff.changedNodes.some((n) => n.nodeId === 'liuren:LR1')).toBe(true);
  });
  it('rejects conflicting domains and missing clock hours', () => {
    expect(() =>
      executeDestinyDag({
        time,
        questionDomain: 'wealth_investment',
        plugins: [liurenPlugin],
        systemInputs: { liuren: { questionDomain: 'career_official' } },
      }),
    ).toThrow(/domain/i);
    expect(() =>
      executeDestinyDag({
        time: { ...time, timePrecision: 'unknown_hour' },
        questionDomain: 'wealth_investment',
        plugins: [liurenPlugin],
      }),
    ).toThrow(/hour/i);
  });
});

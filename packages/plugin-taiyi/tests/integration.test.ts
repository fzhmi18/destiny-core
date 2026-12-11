import { expect, it } from 'vitest';
import { executeDestinyDag, runInvariantChecks } from 'destiny-core';
import {
  taiyiPlugin,
  checkTaiyiInvariants,
  createTaiyiWorkbench,
  compareTaiyiProfiles,
  DEFAULT_TAIYI_PROFILE,
} from '../src/index.js';
const time = {
  localIso: '2024-08-12T10:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
};
const make = () => executeDestinyDag({ time, plugins: [taiyiPlugin] });
it('replays lite nodes after the core deliberately removes detailed source references', () => {
  const graph = executeDestinyDag({ time, plugins: [taiyiPlugin], mode: 'lite' });
  expect(runInvariantChecks(graph, { plugins: [taiyiPlugin] }).violations).toEqual([]);
});
it('mounts a year chart without an hour pillar and follows the core confidence ceiling', () => {
  const graph = executeDestinyDag({
    time: { ...time, timePrecision: 'unknown_hour' },
    plugins: [taiyiPlugin],
  });
  expect(runInvariantChecks(graph, { plugins: [taiyiPlugin] }).violations).toEqual([]);
});
it('mounts TY1–TY4 and reaches L5, evidence dependency closure and RAG', () => {
  const graph = make();
  expect(graph.nodes.filter((n) => n.systemId === 'taiyi').map((n) => n.nodeId)).toEqual([
    'taiyi:TY1',
    'taiyi:TY2',
    'taiyi:TY3',
    'taiyi:TY4',
  ]);
  expect(runInvariantChecks(graph, { plugins: [taiyiPlugin] }).passed).toBe(true);
  const bench = createTaiyiWorkbench(graph);
  expect(bench.evidence.nodes.some((n) => n.nodeId === 'kernel:time:canonical')).toBe(true);
  expect(bench.signature.discreteTokens.some((s) => s.startsWith('taiyi:bureau:'))).toBe(true);
  expect(
    bench
      .verify([
        { claimId: 'workbench', assertionPredicate: { kind: 'has_node', nodeId: 'taiyi:TY4' } },
        { claimId: 'invented', assertionPredicate: { kind: 'has_node', nodeId: 'taiyi:invented' } },
        {
          claimId: 'inflated',
          claimedConfidence: 'exact',
          assertionPredicate: { kind: 'has_node', nodeId: 'taiyi:TY3' },
        },
      ])
      .map((claim) => claim.verified),
  ).toEqual([true, false, false]);
});
it('replays all four payloads and detects tampering', () => {
  const graph = make();
  for (const id of ['TY1', 'TY2', 'TY3', 'TY4']) {
    const bad = {
      ...graph,
      nodes: graph.nodes.map((n) =>
        n.nodeId === `taiyi:${id}` ? { ...n, payload: { ...n.payload, tampered: true } } : n,
      ),
    };
    expect(checkTaiyiInvariants(bad).length).toBeGreaterThan(0);
  }
});
it('compares actual DAGs with explicit epoch choices', () => {
  const result = compareTaiyiProfiles({
    time,
    left: DEFAULT_TAIYI_PROFILE,
    right: { ...DEFAULT_TAIYI_PROFILE, epochSystem: 'custom_epoch', customEpochOffset: 0 },
  });
  expect(result.leftGraph.graphHash).not.toBe(result.rightGraph.graphHash);
});
it('executes the independent natal counter and sixteen placements with its empirical boundary', () => {
  const graph = executeDestinyDag({
    time,
    plugins: [taiyiPlugin],
    systemInputs: { taiyi: { gender: 'male' } },
    systemOptions: { taiyi: { calcMode: 'life_chart' } },
  });
  expect(graph.nodes.find((n) => n.nodeId === 'taiyi:TY1')?.payload.lifeChart).toBeDefined();
  expect(
    graph.observabilityLimitations.some((l) => l.code === 'taiyi_life_chart_classical_heuristic'),
  ).toBe(true);
  expect(runInvariantChecks(graph, { plugins: [taiyiPlugin] }).passed).toBe(true);
});

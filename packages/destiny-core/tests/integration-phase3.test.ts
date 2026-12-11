import { expect, it } from 'vitest';
import { executePhase3Dag } from '../src/graph/phase3.js';
import { packEvidence, verifyAiClaims } from '../src/verifier/index.js';
import { projectMasterWorkbench } from '../src/projectors/workbench/index.js';
import { runInvariantChecks } from '../src/graph/invariants/index.js';
const params = {
  time: {
    localIso: '2026-12-11T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2,
    longitudeDeg: 121.5,
    useTrueSolarTime: false,
  },
  seed: 'phase3',
  questionDomain: 'wealth_investment' as const,
  systems: {
    liuyao: { cast: { method: 'rng' as const } },
    meihua: { cast: { method: 'numbers' as const, upper: 1, lower: 8, moving: 1 } },
    cards: { spread: 'celtic_cross' as const },
    qimen: {},
    almanac: true as const,
    fengshui: { sittingDegrees: 0 },
  },
};
it('integrates all six systems with query, evidence closure, signatures, ledger and workbench', () => {
  const graph = executePhase3Dag(params);
  expect(graph.activeSystems).toEqual(
    expect.arrayContaining(['liuyao', 'qimen', 'meihua', 'cards', 'almanac', 'fengshui']),
  );
  expect(graph.graphHash).toBe(executePhase3Dag(params).graphHash);
  expect(
    graph.query({
      kind: 'node_field_equals',
      nodeId: 'cards:chart',
      field: 'deck',
      expected: 'tarot_78',
    }).matched,
  ).toBe(true);
  expect(packEvidence(graph, ['liuyao:line:6']).nodes.map((n) => n.nodeId)).toContain(
    'kernel:time:canonical',
  );
  expect(projectMasterWorkbench({ graph }).phase3Inspections?.liuyao?.length).toBeGreaterThan(0);
  expect(graph.ragSignature.discreteTokens.some((t) => t.startsWith('qimen:'))).toBe(true);
  expect(runInvariantChecks(graph)).toEqual(
    expect.objectContaining({ passed: true, violations: [] }),
  );
  expect(
    verifyAiClaims(graph, [
      {
        claimId: 'card',
        assertionPredicate: {
          kind: 'node_field_equals',
          nodeId: 'cards:chart',
          field: 'deck',
          expected: 'tarot_78',
        },
        claimedConfidence: 'derived',
      },
    ])[0]?.verified,
  ).toBe(true);
});
it('requires a domain for any B system but permits C-only execution', () => {
  expect(() => executePhase3Dag({ ...params, questionDomain: undefined })).toThrow();
  expect(
    executePhase3Dag({ time: params.time, systems: { almanac: true } }).activeSystems,
  ).toContain('almanac');
});

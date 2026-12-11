import { expect, it } from 'vitest';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import { executePhase3Dag } from '../src/graph/phase3.js';
import { checkPhase3Invariants } from '../src/graph/invariants/phase3.js';
import { verifyAiClaims, packEvidence } from '../src/verifier/index.js';
import { baziPlugin } from '../src/systems/bazi/index.js';
import { executeDestinyDag } from '../src/graph/dag-executor.js';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '2026-12-11T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.2,
  longitudeDeg: 121.5,
  useTrueSolarTime: false,
});
const graph = executePhase3Dag({
  time,
  questionDomain: 'general_inquiry',
  systems: {
    liuyao: { cast: { method: 'rng' } },
    qimen: {},
    meihua: { cast: { method: 'numbers', upper: 1, lower: 8, moving: 1 } },
    cards: { spread: 'timeline' },
    fengshui: { sittingDegrees: 0 },
    almanac: true,
  },
});
it('resolves every Phase 3 graph clause in both canon packages without invented classical verdicts', () => {
  const zh = createCanonZhLoader(),
    en = createCanonEnLoader();
  for (const key of graph.nodes
    .flatMap((n) => n.clauseKeys)
    .concat(graph.edges.flatMap((e) => e.clauseKeys))) {
    expect(zh.lookup(key), key).toBeDefined();
    expect(en.lookup(key), key).toBeDefined();
  }
  const phase3 = (keys: readonly string[]) =>
    keys.filter((k) => /^(liuyao|qimen|meihua|cards|almanac|fengshui):/.test(k)).sort();
  expect(phase3(zh.keys())).toEqual(phase3(en.keys()));
  expect(phase3(en.keys()).filter((k) => k.startsWith('qimen:stem.'))).toHaveLength(100);
  expect(phase3(en.keys()).filter((k) => k.startsWith('fengshui:pair.'))).toHaveLength(81);
  expect(en.lookup('qimen:stem.0_0')?.interpretationStatus).toBe('pending_collation');
});
it('rejects confidence inflation for response candidates', () => {
  const result = verifyAiClaims(graph, [
    {
      claimId: 'window',
      assertionPredicate: { kind: 'has_node', nodeId: 'liuyao:response' },
      claimedConfidence: 'exact',
    },
  ]);
  expect(result[0]?.verified).toBe(false);
  expect(result[0]?.mismatchReasonClauseKey).toBe('verifier:confidence_inflation');
});
it('detects changed-line cross-position edges, static sources and damage to external forces', () => {
  const base = graph.edges.find((e) => e.systemId === 'liuyao');
  if (!base) throw new Error('Missing fixture edge');
  for (const [metadata, sourceNodeId, targetNodeId, code] of [
    [{ tier: 3 }, 'liuyao:changed:1', 'liuyao:line:2', 'INV_LIUYAO_CHANGED_CROSS_POSITION'],
    [{ tier: 2 }, 'missing', 'liuyao:changed:2', 'INV_LIUYAO_MOVING_CAPABILITY'],
    [{ tier: 1 }, 'liuyao:line:1', 'kernel:pillar:month', 'INV_LIUYAO_EXTERNAL_IMMUNITY'],
    [{ tier: 9 }, 'liuyao:line:1', 'liuyao:line:2', 'INV_LIUYAO_UNKNOWN_PERMISSION_TIER'],
  ] as const) {
    const altered = { ...graph, edges: [{ ...base, metadata, sourceNodeId, targetNodeId }] };
    expect(checkPhase3Invariants(altered).map((v) => v.code)).toContain(code);
  }
});
it('detects missing landform limits, duplicate cards, domain and plate conservation', () => {
  const missingDomain = { ...graph };
  delete (missingDomain as { questionDomain?: string }).questionDomain;
  expect(checkPhase3Invariants(missingDomain).map((v) => v.code)).toContain(
    'INV_PHASE3_MISSING_DOMAIN',
  );
  const altered = {
    ...graph,
    nodes: graph.nodes.map((n) =>
      n.nodeId === 'fengshui:chart'
        ? { ...n, payload: {} }
        : n.systemId === 'cards' && n.kind === 'card'
          ? { ...n, payload: { cardId: 'duplicate' } }
          : n.systemId === 'qimen' && n.kind === 'palace'
            ? {
                ...n,
                payload: { earthStems: [], heavenStems: [], stars: [], gates: [], spirits: [] },
              }
            : n,
    ),
  };
  expect(checkPhase3Invariants(altered).map((v) => v.code)).toEqual(
    expect.arrayContaining([
      'INV_CARDS_DUPLICATE_DRAW',
      'INV_FENGSHUI_LANDFORM_LIMIT',
      'INV_QIMEN_PLATE_CONSERVATION',
    ]),
  );
});
it('carries full participant graph snapshots through election evidence and enforces heuristic confidence', () => {
  const participant = executeDestinyDag({
    time,
    plugins: [baziPlugin],
    systemInputs: { bazi: { gender: 'female' } },
  });
  const g = executePhase3Dag({
    time,
    systems: {
      almanac: {
        election: {
          activity: 'travel',
          participants: [{ participantId: 'p1', graph: participant }],
          candidates: [time],
        },
      },
    },
  });
  const pack = packEvidence(g, ['almanac:election']);
  expect(
    pack.nodes.find((n) => n.nodeId === 'almanac:participant:p1')?.payload.sourceGraphHash,
  ).toBe(participant.graphHash);
  expect(g.query({ kind: 'has_node', nodeId: 'almanac:election' }).effectiveConfidence).toBe(
    'heuristic',
  );
});
it('separates election activities in RAG signatures and retains the medical boundary in the graph', () => {
  const run = (activity: 'travel' | 'contract') =>
    executePhase3Dag({
      time,
      systems: { almanac: { election: { activity, participants: [], candidates: [time] } } },
    });
  expect(run('travel').ragSignature.signatureHash).not.toBe(
    run('contract').ragSignature.signatureHash,
  );
  const g = executePhase3Dag({
    time,
    systems: {
      almanac: {
        election: {
          activity: 'cesarean',
          participants: [],
          candidates: [time],
          childGender: 'female',
          medicalWindow: {
            startUtcMs: time.utcEpochMs - 1,
            endUtcMs: time.utcEpochMs + 1,
            clinicianApproved: true,
          },
        },
      },
    },
  });
  expect(g.observabilityLimitations.map((l) => l.code)).toContain('CESAREAN_MEDICAL_PRIORITY');
  expect(packEvidence(g, ['almanac:election']).limitations.map((l) => l.code)).toContain(
    'CESAREAN_MEDICAL_PRIORITY',
  );
});

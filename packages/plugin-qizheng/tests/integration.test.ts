import { expect, it } from 'vitest';
import { executeDestinyDag, runInvariantChecks, hashCanonical } from 'destiny-core';
import type { LifeDomainEvidence } from 'destiny-core';
import { MANSIONS_28 } from 'destiny-core/primitives';
import { buildQizhengChart } from '../src/chart.js';
import { checkQizhengInvariants } from '../src/invariants.js';
import { qizhengPlugin } from '../src/plugin.js';
import { DEFAULT_QIZHENG_PROFILE } from '../src/profile.js';
import { required } from '../src/checked.js';
import {
  createQizhengWorkbench,
  compareQizhengCharts,
  compareQizhengProfiles,
  synthesizeQizhengEvidence,
} from '../src/workbench.js';
const time = {
  localIso: '2024-08-12T10:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
};
const profile = {
  ...DEFAULT_QIZHENG_PROFILE,
  ziqiEpochPolicy: 'custom_epoch' as const,
  mansionRegistry: {
    registryId: 'test:custom',
    source: 'synthetic geometry, not historical',
    calibrationStatus: 'custom' as const,
    coordinateFrame: 'tropical_ecliptic_of_date' as const,
    boundaries: MANSIONS_28.map((m, i) => ({
      code: m.code,
      startArcseconds: Math.floor((i * 1296000) / 28),
    })),
  },
  ziqiEpoch: {
    anchorUtcIso: '2000-01-01T12:00:00Z',
    anchorLongitudeDeg: 350,
    periodDays: 10227,
    source: 'synthetic epoch',
    calibrationStatus: 'custom' as const,
  },
  limits: {
    ...DEFAULT_QIZHENG_PROFILE.limits,
    entryAgeYears: 13,
    startRule: 'explicit_entry_age' as const,
  },
};
const make = () =>
  executeDestinyDag({
    time,
    plugins: [qizhengPlugin],
    systemInputs: { qizheng: { gender: 'male', targetTransitYear: 2025 } },
    systemOptions: { qizheng: profile },
  });
it('mounts the four nodes, packs evidence, and passes actual graph invariant/verifier protocols', () => {
  const graph = make(),
    bench = createQizhengWorkbench(graph);
  expect(runInvariantChecks(graph, { plugins: [qizhengPlugin] }).violations).toEqual([]);
  expect(bench.evidence.nodes.some((n) => n.nodeId === 'kernel:time:canonical')).toBe(true);
  expect(bench.signature.discreteTokens).toContain('qizheng:node:true_node');
  expect(
    bench
      .verify([
        { claimId: 'real', assertionPredicate: { kind: 'has_node', nodeId: 'qizheng:QZ4' } },
        {
          claimId: 'wrong',
          assertionPredicate: {
            kind: 'node_field_equals',
            nodeId: 'qizheng:QZ1',
            field: 'lifeBranch',
            expected: -1,
          },
        },
        {
          claimId: 'inflated',
          claimedConfidence: 'exact',
          assertionPredicate: { kind: 'has_node', nodeId: 'qizheng:QZ3' },
        },
      ])
      .map((x) => x.verified),
  ).toEqual([true, false, false]);
  expect(hashCanonical(make())).toBe(hashCanonical(graph));
});
it('detects tampered longitude, daytime, limits, body nodes and relation evidence', () => {
  for (const id of ['qizheng:QZ1', 'qizheng:QZ2', 'qizheng:QZ3', 'qizheng:star:sun']) {
    const graph = make(),
      bad = {
        ...graph,
        nodes: graph.nodes.map((n) =>
          n.nodeId === id ? { ...n, payload: { ...n.payload, tampered: true } } : n,
        ),
      };
    expect(checkQizhengInvariants(bad).some((x) => x.severity === 'error')).toBe(true);
  }
  const graph = make();
  expect(
    checkQizhengInvariants({
      ...graph,
      edges: graph.edges.filter((e) => e.systemId !== 'qizheng'),
    }),
  ).not.toEqual([]);
});
it('compares explicit node and mansion profiles through GraphDiff', () => {
  const r = compareQizhengProfiles({
    time,
    gender: 'male',
    left: profile,
    right: { ...profile, nodePolicy: 'mean_node' },
  });
  expect(r.diff.changedNodes.some((n) => n.nodeId === 'qizheng:QZ1')).toBe(true);
});
it('compares both directions in synastry without changing coordinate frames', () => {
  const graph = make(),
    a = buildQizhengChart(graph.timeContext, profile),
    b = buildQizhengChart(graph.timeContext, profile);
  const result = compareQizhengCharts(a, b);
  expect(result.rulerRelations).toHaveLength(2);
  expect(result.contacts.filter((x) => x.left === x.right)).toHaveLength(11);
});
it('uses L3 shared theme/facet and real time intersection for four systems', () => {
  const evidence = (
    systemId: LifeDomainEvidence['systemId'],
    polarity: LifeDomainEvidence['polarity'],
    start: number,
    end: number,
  ): LifeDomainEvidence => ({
    id: `test:${systemId}`,
    systemId,
    domain: 'career_authority',
    polarity,
    facet: 'career_opportunity',
    nodeIds: [`${systemId}:test`],
    temporal: {
      sliceId: `slice:${systemId}`,
      systemId,
      basis: 'gregorian',
      explicitBounds: { startUtcMs: start, endUtcMs: end },
    },
  });
  const result = synthesizeQizhengEvidence(
    [evidence('qizheng', 'support', 0, 1000)],
    [
      evidence('bazi', 'support', 500, 1500),
      evidence('ziwei', 'challenge', 900, 1900),
      evidence('astrology', 'support', 2000, 3000),
    ],
  );
  expect(result.relations.some((r) => r.relationType === 'CORROBORATES')).toBe(true);
  expect(result.relations.some((r) => r.relationType === 'CONFLICTS_WITH')).toBe(true);
  expect(result.relations.some((r) => r.rightEvidenceId === 'test:astrology')).toBe(false);
  expect(
    required(
      result.relations.find(
        (r) => r.leftEvidenceId === 'test:qizheng' && r.rightEvidenceId === 'test:bazi',
      ),
    ).intersection,
  ).toEqual({ startUtcMs: 500, endUtcMs: 1000 });
});

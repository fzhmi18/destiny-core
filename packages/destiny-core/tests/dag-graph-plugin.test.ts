import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import { liurenPluginStub } from '@destiny-core/plugin-liuren';
import { qizhengPluginStub } from '@destiny-core/plugin-qizheng';
import { taiyiPluginStub } from '@destiny-core/plugin-taiyi';
import { matchCasesByDiscreteTokens, type RagCanonicalCase } from '@destiny-core/rag-cases';
import {
  applyRuleOverlay,
  canonicalStringify,
  compareRuleProfiles,
  createPluginRegistry,
  DagCycleError,
  DagDependencyError,
  DEFAULT_ORTHODOX_PROFILE,
  evaluateGraphPredicate,
  executeDestinyDag,
  runInvariantChecks,
  serializeDestinyGraph,
  sha256Hex,
  topologicalSortSteps,
  type AnyMetaphysicsPlugin,
  type DestinyGraph,
  type RuleOverlay,
  type RuleProfile,
} from 'destiny-core';

describe('DAG Dual-Mode Executor, Isomorphic Hash, L5 Invariants & Plugin Protocol', () => {
  it('matches Node crypto SHA-256 bit-for-bit and canonicalizes key order, -0, Map, Set & NaN guard', () => {
    const vectors = ['', 'abc', 'destiny-core:phase0:立春:2024', 'a'.repeat(200)];
    for (const vec of vectors) {
      const expected = createHash('sha256').update(vec, 'utf8').digest('hex');
      expect(sha256Hex(vec)).toBe(expected);
    }

    const objA = { z: 1, a: -0, nested: { b: true, a: [1, undefined, 'x'] }, u: undefined };
    const objB = { nested: { a: [1, null, 'x'], b: true }, a: 0, z: 1 };
    expect(canonicalStringify(objA)).toBe(canonicalStringify(objB));

    const mapVal = new Map<string, number>([
      ['k2', 2],
      ['k1', 1],
    ]);
    const setVal = new Set<string>(['s2', 's1']);
    expect(canonicalStringify({ m: mapVal, s: setVal })).toContain('"$map"');
    expect(() => canonicalStringify({ bad: Number.NaN })).toThrow(RangeError);
    expect(() => canonicalStringify({ bad: Number.POSITIVE_INFINITY })).toThrow(RangeError);
  });

  it('executes DAG in full vs lite modes, propagates confidence lattice, and detects cycles/missing deps', () => {
    const timeInput = {
      localIso: '2024-02-04T16:30:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 39.9042,
      longitudeDeg: 116.4074,
    };

    const fullGraph = executeDestinyDag({
      time: timeInput,
      mode: 'full',
      customSteps: [
        {
          stepId: '10_custom_derived',
          systemId: 'bazi',
          phaseLabel: 'Custom Heuristic Branch Test',
          dependsOnSteps: ['01_kernel_pillars_and_relations'],
          execute() {
            return {
              nodes: [
                {
                  nodeId: 'bazi:test:heuristic_parent',
                  systemId: 'bazi',
                  kind: 'pattern',
                  confidence: 'heuristic',
                  dependsOn: ['kernel:pillar:day'],
                  themeTags: ['career_authority'],
                  payload: { score: 88 },
                  ruleRefs: [
                    {
                      ruleId: 'bazi.test.v1',
                      canonSourceId: 'ziping_zhenquan',
                      sectionCode: 'ch1',
                      schoolTag: 'ziping',
                    },
                  ],
                  clauseKeys: ['bazi:pattern.official', 'bazi:pattern.extra'],
                },
                {
                  nodeId: 'bazi:test:child_clamped',
                  systemId: 'bazi',
                  kind: 'verdict',
                  // Claims exact, must be clamped down to heuristic by parent!
                  confidence: 'exact',
                  dependsOn: ['bazi:test:heuristic_parent'],
                  themeTags: ['career_authority'],
                  payload: { rank: 'A' },
                  ruleRefs: [],
                  clauseKeys: ['bazi:verdict.a'],
                },
              ],
              themeDeltas: { career_authority: 0.75 },
            };
          },
        },
      ],
    });

    const liteGraph = executeDestinyDag({
      time: timeInput,
      mode: 'lite',
    });

    expect(fullGraph.deductionLedger.length).toBeGreaterThan(0);
    expect(liteGraph.deductionLedger).toHaveLength(0);
    expect(liteGraph.nodes.every((n) => n.ruleRefs.length === 0)).toBe(true);

    const clampedChild = fullGraph.nodes.find((n) => n.nodeId === 'bazi:test:child_clamped');
    expect(clampedChild?.confidence).toBe('heuristic');
    expect(fullGraph.themeWeights.career_authority).toBe(0.75);
    expect(runInvariantChecks(fullGraph).passed).toBe(true);
    expect(runInvariantChecks(liteGraph).passed).toBe(true);

    // Deterministic canonical serialization
    const json1 = serializeDestinyGraph(fullGraph);
    const json2 = serializeDestinyGraph(
      executeDestinyDag({ time: timeInput, mode: 'full', customSteps: [] }),
    );
    expect(json1.length).toBeGreaterThan(200);
    expect(json2).not.toBe(json1);

    // Predicate query evaluator
    expect(
      evaluateGraphPredicate(fullGraph, {
        kind: 'node_field_equals',
        nodeId: 'bazi:test:heuristic_parent',
        field: 'score',
        expected: 88,
      }).matched,
    ).toBe(true);
    expect(
      evaluateGraphPredicate(fullGraph, { kind: 'has_node', nodeId: 'non_existent' }).matched,
    ).toBe(false);
    expect(
      evaluateGraphPredicate(fullGraph, {
        kind: 'has_edge',
        relationType: fullGraph.edges[0]?.relationType ?? 'NONE',
      }).matched,
    ).toBe(fullGraph.edges.length > 0);

    // Cycle & unresolved dependency detection
    expect(() =>
      topologicalSortSteps([
        {
          stepId: 'a',
          systemId: 'kernel',
          phaseLabel: 'A',
          dependsOnSteps: ['b'],
          execute: () => ({ nodes: [] }),
        },
        {
          stepId: 'b',
          systemId: 'kernel',
          phaseLabel: 'B',
          dependsOnSteps: ['a'],
          execute: () => ({ nodes: [] }),
        },
      ]),
    ).toThrow(DagCycleError);

    expect(() =>
      topologicalSortSteps([
        {
          stepId: 'a',
          systemId: 'kernel',
          phaseLabel: 'A',
          dependsOnSteps: ['missing'],
          execute: () => ({ nodes: [] }),
        },
      ]),
    ).toThrow(DagDependencyError);
  });

  it('mounts official Phase 5A/5B/5C plugin stubs, enforces questionDomain, and links canon & RAG packages', () => {
    const registry = createPluginRegistry();
    registry.register(liurenPluginStub);
    registry.register(qizhengPluginStub);
    registry.register(taiyiPluginStub);

    expect(registry.list().map((p) => p.systemId)).toEqual(['liuren', 'qizheng', 'taiyi']);
    expect(() => registry.register(liurenPluginStub)).toThrow(/Duplicate/);

    // Paradigm B divination plugin without questionDomain must throw
    expect(() =>
      executeDestinyDag({
        time: {
          localIso: '2024-08-12T10:30:00',
          latitudeDeg: 31.2304,
          longitudeDeg: 121.4737,
        },
        pluginRegistry: registry,
      }),
    ).toThrow(/questionDomain/);

    const graph = executeDestinyDag({
      time: {
        localIso: '2024-08-12T10:30:00',
        latitudeDeg: 31.2304,
        longitudeDeg: 121.4737,
      },
      questionDomain: 'career_official',
      pluginRegistry: registry,
      systemInputs: {
        liuren: { questionDomain: 'career_official' },
        qizheng: { gender: 'male' },
        taiyi: { accumulationScale: 'year' },
      },
    });

    expect(graph.activeSystems).toEqual(['liuren', 'qizheng', 'taiyi']);
    expect(graph.ragSignature.discreteTokens.some((t) => t.startsWith('liuren:method:'))).toBe(
      true,
    );
    expect(graph.nodes.some((n) => n.nodeId === 'qizheng:QZ4')).toBe(true);
    expect(graph.nodes.some((n) => n.nodeId === 'taiyi:TY4')).toBe(true);
    expect(graph.ragSignature.discreteTokens.some((t) => t.startsWith('taiyi:bureau:'))).toBe(true);
    expect(
      graph.observabilityLimitations.some((l) => l.code === 'TAIYI_MODERN_EMPIRICAL_BOUNDARY'),
    ).toBe(true);

    const inv = runInvariantChecks(graph, { plugins: registry.list() });
    expect(inv.passed).toBe(true);

    // Verify canon-zh, canon-en, and rag-cases interoperability
    const zh = createCanonZhLoader();
    const en = createCanonEnLoader();
    const boundaryZh = zh.lookup('kernel:boundary.solar_term_crossing');
    expect(boundaryZh?.licenseBasis).toBe('public_domain');
    expect(boundaryZh?.sourceBook).toBeTruthy();
    expect(boundaryZh?.eraOrAuthor).toBeTruthy();
    expect(boundaryZh?.editionNote).toBeTruthy();
    expect(en.lookup('kernel:boundary.solar_term_crossing')?.licenseBasis).toBe('public_domain');
    expect(en.lookup('kernel:boundary.solar_term_crossing')?.termEn).toContain('Solar Term');
    expect(zh.lookup('ethics:medical_diagnosis_prohibited')?.licenseBasis).toBe(
      'original_synthesis',
    );

    const sampleCorpus: RagCanonicalCase[] = [
      {
        caseId: 'case-001',
        systemId: 'liuren',
        canonSourceId: 'liuren_zhinan',
        sourceBook: '大六壬指南',
        eraOrAuthor: '明·陈公献',
        editionNote: '公版通行本案例测试',
        licenseBasis: 'public_domain',
        signature: graph.ragSignature,
        verdictClauseKeys: ['liuren:zhinan.career_01'],
      },
    ];
    const ragHits = matchCasesByDiscreteTokens(
      graph.ragSignature.discreteTokens.filter((t) => t.startsWith('liuren:')),
      sampleCorpus,
    );
    expect(ragHits).toHaveLength(1);
    expect(ragHits[0]?.jaccardScore).toBeGreaterThan(0);
  });

  it('applies declarative RuleOverlay AST and diffs divergent RuleProfiles via compareRuleProfiles', () => {
    // Late Zi timestamp 23:30 at 120E (with EoT small on April 15 ~ 0s -> remains 23:30)
    const lateZiInput = {
      localIso: '2024-04-15T23:30:00',
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.2304,
      longitudeDeg: 120.0,
    };

    const nextDayZiProfile: RuleProfile = {
      ...DEFAULT_ORTHODOX_PROFILE,
      profileId: 'roll_at_23_school_v1',
      time: {
        ...DEFAULT_ORTHODOX_PROFILE.time,
        ziHourSplitMode: 'roll_day_at_23',
      },
    };

    const cmp = compareRuleProfiles({
      timeInput: lateZiInput,
      leftProfile: DEFAULT_ORTHODOX_PROFILE,
      rightProfile: nextDayZiProfile,
    });

    expect(cmp.diff.identical).toBe(false);
    expect(cmp.diff.pillarChangedFlags.day).toBe(true);
    expect(cmp.diff.pillarChangedFlags.hour).toBe(false); // Both derive Zi hour stem from next day!
    expect(cmp.diff.changedNodes.some((n) => n.nodeId === 'kernel:pillar:day')).toBe(true);

    // Apply RuleOverlay testing and/or/not/node_exists/node_payload_eq/edge_matches & actions
    const firstEdgeId = cmp.leftGraph.edges[0]?.edgeId;
    const overlay: RuleOverlay = {
      overlayId: 'private_lineage_demo',
      lineageName: 'Jiangnan Blind Lineage',
      version: '1.0.0',
      rules: [
        {
          customRuleId: 'rule_zi_hour_special',
          targetSystem: 'bazi',
          priority: 10,
          when: {
            op: 'and',
            items: [
              { op: 'node_exists', nodeKind: 'ganzhi_pillar', nodeIdPrefix: 'kernel:pillar:' },
              {
                op: 'or',
                items: [
                  {
                    op: 'node_payload_eq',
                    nodeId: 'kernel:pillar:hour',
                    field: 'branchIndex',
                    value: 0,
                  },
                  { op: 'not', item: { op: 'node_exists', nodeKind: 'impossible_kind' } },
                ],
              },
            ],
          },
          then: [
            {
              kind: 'emit_derived_node',
              nodeId: 'overlay:lineage:night_zi_seal',
              nodeKind: 'lineage_tag',
              confidence: 'heuristic',
              clauseKey: 'overlay:blind.night_zi',
              themeTags: ['vitality_self'],
              payload: { active: true, weightBoost: 15 },
            },
            {
              kind: 'adjust_theme_weight',
              theme: 'vitality_self',
              delta: 0.25,
              reasonClauseKey: 'overlay:blind.night_zi',
            },
            ...(firstEdgeId
              ? [
                  {
                    kind: 'override_edge_state' as const,
                    edgeId: firstEdgeId,
                    nextState: 'CONDITIONAL' as const,
                    reasonClauseKey: 'overlay:blind.edge_mod' as const,
                  },
                ]
              : []),
          ],
        },
      ],
    };

    const overlaid = applyRuleOverlay(cmp.leftGraph, overlay);
    expect(overlaid.graphHash).not.toBe(cmp.leftGraph.graphHash);
    expect(overlaid.overlayHitTrace).toHaveLength(1);
    expect(overlaid.themeWeights.vitality_self).toBe(0.25);
    expect(overlaid.nodes.some((n) => n.nodeId === 'overlay:lineage:night_zi_seal')).toBe(true);
    expect(runInvariantChecks(overlaid).passed).toBe(true);

    // Exercise edge_matches in RuleOverlay, diffDestinyGraphs node/edge additions/removals/stateTransitions, and filtered has_edge
    if (firstEdgeId) {
      const firstEdge = cmp.leftGraph.edges[0] as DestinyGraph['edges'][number];
      const edgeOverlay: RuleOverlay = {
        overlayId: 'edge_match_test',
        lineageName: 'Test',
        version: '1.0.0',
        rules: [
          {
            customRuleId: 'r_edge',
            targetSystem: 'bazi',
            priority: 5,
            when: {
              op: 'edge_matches',
              relationType: firstEdge.relationType,
              state: firstEdge.state,
              sourceNodeId: firstEdge.sourceNodeId,
              targetNodeId: firstEdge.targetNodeId,
            },
            then: [
              {
                kind: 'override_edge_state',
                edgeId: firstEdgeId,
                nextState: 'BLOCKED',
                reasonClauseKey: 'overlay:test.blocked',
              },
            ],
          },
        ],
      };
      const edgeModified = applyRuleOverlay(cmp.leftGraph, edgeOverlay);
      expect(
        evaluateGraphPredicate(edgeModified, {
          kind: 'has_edge',
          relationType: firstEdge.relationType,
          state: 'BLOCKED',
          participantNodeId: firstEdge.sourceNodeId,
        }).matched,
      ).toBe(true);
    }
  });

  it('catches structural, confidence-escalation, cycle, and hash-tampering violations in L5 runInvariantChecks', () => {
    const valid = executeDestinyDag({
      time: {
        localIso: '2024-06-21T12:00:00',
        latitudeDeg: 39.9042,
        longitudeDeg: 116.4074,
      },
    });
    expect(runInvariantChecks(valid).passed).toBe(true);

    // Tamper hash + inject confidence escalation + cycle + dangling edge
    const tampered: DestinyGraph = {
      ...valid,
      graphHash: '0'.repeat(64),
      nodes: [
        ...valid.nodes,
        {
          nodeId: 'tamper:heur',
          systemId: 'bazi',
          kind: 't',
          confidence: 'heuristic',
          dependsOn: ['tamper:exact_escalated'],
          themeTags: [],
          payload: {},
          ruleRefs: [],
          clauseKeys: [],
        },
        {
          nodeId: 'tamper:exact_escalated',
          systemId: 'bazi',
          kind: 't',
          confidence: 'exact',
          dependsOn: ['tamper:heur', 'missing:node'],
          themeTags: [],
          payload: {},
          ruleRefs: [],
          clauseKeys: [],
        },
      ],
      edges: [
        ...valid.edges,
        {
          edgeId: 'tamper:dangling_edge',
          systemId: 'bazi',
          relationType: 'TEST',
          sourceNodeId: 'kernel:time:canonical',
          targetNodeId: 'ghost:node',
          participantNodeIds: ['kernel:time:canonical', 'ghost:node'],
          state: 'ACTIVE',
          confidence: 'exact',
          weight: 1,
          metadata: {},
          ruleRefs: [],
          clauseKeys: [],
        },
      ],
    };

    const report = runInvariantChecks(tampered, {
      plugins: [liurenPluginStub as unknown as AnyMetaphysicsPlugin],
    });
    expect(report.passed).toBe(false);
    const codes = new Set(report.violations.map((v) => v.code));
    expect(codes.has('INV_GRAPH_HASH_MISMATCH')).toBe(true);
    expect(codes.has('INV_CONFIDENCE_ESCALATION')).toBe(true);
    expect(codes.has('INV_MISSING_DEPENDENCY_NODE')).toBe(true);
    expect(codes.has('INV_DAG_NODE_CYCLE')).toBe(true);
    expect(codes.has('INV_DANGLING_EDGE_ENDPOINT')).toBe(true);
  });
});

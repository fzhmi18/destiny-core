import { expect, it } from 'vitest';
import {
  applyRuleOverlay,
  executeDestinyDag,
  parseRuleOverlay,
  serializeRuleOverlay,
  hashRuleOverlay,
  runInvariantChecks,
} from '../src/graph/index.js';
import type { RuleOverlay } from '../src/types/index.js';

const graph = () =>
  executeDestinyDag({
    time: {
      localIso: '2024-05-01T12:00:00',
      explicitUtcOffsetMinutes: 480,
      latitudeDeg: 30,
      longitudeDeg: 120,
    },
  });
const overlay: RuleOverlay = {
  overlayId: 'master.demo',
  lineageName: 'Demo',
  version: '1.0.0',
  rules: [
    {
      customRuleId: 'wealth',
      targetSystem: 'bazi',
      priority: 1,
      when: { op: 'node_exists', nodeKind: 'ganzhi_pillar' },
      then: [
        {
          kind: 'adjust_theme_weight',
          theme: 'wealth_resource',
          delta: 0.2,
          reasonClauseKey: 'private:wealth',
        },
      ],
    },
  ],
};
it('round trips canonical versioned overlays and rejects malformed external AST', () => {
  expect(parseRuleOverlay(serializeRuleOverlay(overlay))).toEqual({
    ...overlay,
    schemaVersion: '1.0',
  });
  for (const change of [
    { version: 'latest' },
    { extra: true },
    { rules: [{ ...overlay.rules[0], priority: Infinity }] },
  ])
    expect(() => parseRuleOverlay({ ...overlay, ...change })).toThrow();
  let when: unknown = { op: 'node_exists', nodeKind: 'x' };
  for (let i = 0; i < 80; i++) when = { op: 'not', item: when };
  expect(() => parseRuleOverlay({ ...overlay, rules: [{ ...overlay.rules[0], when }] })).toThrow();
});
it('binds all overlay content and version even when no rule fires', () => {
  const base = graph();
  const unused = { ...overlay, rules: [] };
  const a = applyRuleOverlay(base, unused);
  expect(a.graphHash).not.toBe(base.graphHash);
  expect(applyRuleOverlay(base, { ...unused, version: '1.0.1' }).graphHash).not.toBe(a.graphHash);
  expect(a.overlayBindings?.[0]?.overlayHash).toBe(hashRuleOverlay(unused));
  expect(runInvariantChecks(a).passed).toBe(true);
  expect(() => applyRuleOverlay(a, unused)).toThrow(/duplicate/i);
  expect(() => applyRuleOverlay(base, { ...unused, targetGraphHash: '0'.repeat(64) })).toThrow(
    /binding/i,
  );
});
it('rejects duplicate rule IDs, writes to core nodes and missing edges atomically', () => {
  const base = graph();
  expect(() =>
    parseRuleOverlay({ ...overlay, rules: [overlay.rules[0], overlay.rules[0]] }),
  ).toThrow(/duplicate/i);
  const emit = {
    kind: 'emit_derived_node',
    nodeId: base.nodes[0]?.nodeId,
    nodeKind: 'x',
    confidence: 'heuristic',
    clauseKey: 'private:x',
    payload: {},
  };
  expect(() =>
    applyRuleOverlay(base, {
      ...overlay,
      rules: [{ ...overlay.rules[0], then: [emit] }],
    } as RuleOverlay),
  ).toThrow(/conflict/i);
  expect(() =>
    applyRuleOverlay(base, {
      ...overlay,
      rules: [
        {
          ...overlay.rules[0],
          then: [
            {
              kind: 'override_edge_state',
              edgeId: 'missing',
              nextState: 'BLOCKED',
              reasonClauseKey: 'private:x',
            },
          ],
        },
      ],
    } as RuleOverlay),
  ).toThrow(/missing/i);
  expect(base.themeWeights.wealth_resource).toBe(0);
});
it('binds private clauses, applies coefficients in priority order, and detects overlapping node writes', () => {
  const base = graph();
  const rule = overlay.rules[0];
  if (!rule) throw new Error('Missing test rule.');
  const configured: RuleOverlay = {
    ...overlay,
    targetGraphHash: base.graphHash,
    clauseDefinitions: { 'private:wealth': 'Private interpretation.' },
    rules: [
      rule,
      {
        ...rule,
        customRuleId: 'scale',
        priority: 0,
        then: [
          {
            kind: 'scale_theme_weight',
            theme: 'wealth_resource',
            factor: 1.5,
            reasonClauseKey: 'private:wealth',
          },
        ],
      },
    ],
  };
  const result = applyRuleOverlay(base, configured);
  expect(result.themeWeights.wealth_resource).toBe(0.3);
  expect(
    applyRuleOverlay(base, { ...configured, clauseDefinitions: { 'private:wealth': 'Revision.' } })
      .graphHash,
  ).not.toBe(result.graphHash);
  const emit = {
    kind: 'emit_derived_node' as const,
    nodeId: 'overlay:new',
    nodeKind: 'shensha',
    confidence: 'heuristic' as const,
    clauseKey: 'private:wealth' as const,
    payload: { active: true },
  };
  expect(() =>
    applyRuleOverlay(base, { ...overlay, rules: [{ ...rule, then: [emit, emit] }] }),
  ).toThrow(/conflict/i);
});
it('rejects cycles, non-JSON instances, unknown schema, unsupported confidence and nonfinite weights', () => {
  const circular: { item?: unknown } = {};
  circular.item = circular;
  for (const invalid of [
    circular,
    new Date(),
    { ...overlay, schemaVersion: '2.0' },
    {
      ...overlay,
      rules: [
        {
          ...overlay.rules[0],
          then: [
            {
              kind: 'adjust_theme_weight',
              theme: 'wealth_resource',
              delta: NaN,
              reasonClauseKey: 'private:x',
            },
          ],
        },
      ],
    },
  ])
    expect(() => parseRuleOverlay(invalid)).toThrow();
  expect(parseRuleOverlay({ ...overlay, version: '1' }).version).toBe('1.0.0');
  expect(() => parseRuleOverlay({ ...overlay, version: '1', schemaVersion: '1.0' })).toThrow();
});

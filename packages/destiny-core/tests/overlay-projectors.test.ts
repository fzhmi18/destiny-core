import { expect, it } from 'vitest';
import {
  applyRuleOverlay,
  executeDestinyDag,
  baziPlugin,
  projectBaziKline,
  projectBaziSynastry,
  recommendNamingProfile,
  evaluatePersonalName,
  verifyKlineSeriesInvariants,
  type DestinyGraph,
  type OverlayActionAst,
} from '../src/index.js';
import { projectAuspicious } from '../src/projectors/auspicious/index.js';
import type { B3RelationsZuogongPayload } from '../src/systems/bazi/index.js';

const graph = () =>
  executeDestinyDag({
    time: {
      localIso: '1990-05-18T10:30:00',
      explicitUtcOffsetMinutes: 480,
      latitudeDeg: 31.2,
      longitudeDeg: 120,
      useTrueSolarTime: false,
    },
    plugins: [baziPlugin],
    mode: 'full',
    systemInputs: { bazi: { gender: 'male' } },
  });
function overlay(base: DestinyGraph, actions: readonly OverlayActionAst[], id = 'projectors') {
  return applyRuleOverlay(base, {
    overlayId: id,
    lineageName: 'Projection regression',
    version: '1.0.0',
    rules: [
      {
        customRuleId: 'adjust',
        targetSystem: 'bazi',
        priority: 1,
        when: { op: 'node_exists', nodeKind: 'ganzhi_pillar' },
        then: actions,
      },
    ],
  });
}
const kline = (g: DestinyGraph) => projectBaziKline(g, { startAge: 20, endAge: 23 });
const name = (g: DestinyGraph) => evaluatePersonalName(g, { surname: '王', givenName: '梓涵' });
const election = (g: DestinyGraph) =>
  projectAuspicious({
    activity: 'marriage',
    participants: [{ participantId: 'a', graph: g }],
    candidates: [g.timeContext],
  });

it('preserves all four projector outputs exactly for no-op overlays', () => {
  const base = graph(),
    unchanged = overlay(base, [
      {
        kind: 'adjust_theme_weight',
        theme: 'wealth_resource',
        delta: 0,
        reasonClauseKey: 'private:noop',
      },
    ]);
  expect(unchanged.graphHash).not.toBe(base.graphHash);
  expect(kline(unchanged)).toEqual(kline(base));
  expect(projectBaziSynastry(unchanged, base)).toEqual(projectBaziSynastry(base, base));
  expect(recommendNamingProfile(unchanged)).toEqual(recommendNamingProfile(base));
  expect(name(unchanged)).toEqual(name(base));
  expect(election(unchanged)).toEqual(election(base));
});

it('propagates theme changes through all four projectors while conserving OHLC and election ledger', () => {
  const base = graph();
  const adjusted = overlay(
    base,
    [
      'career_authority',
      'wealth_resource',
      'relationship_union',
      'vitality_self',
      'intellect_creativity',
      'mobility_change',
    ].map(
      (theme) =>
        ({
          kind: 'adjust_theme_weight',
          theme,
          delta: -2,
          reasonClauseKey: 'private:projection',
        }) as const,
    ),
  );
  expect(adjusted.graphHash).not.toBe(base.graphHash);
  const result = kline(adjusted);
  expect(result.annualBars).not.toEqual(kline(base).annualBars);
  expect(verifyKlineSeriesInvariants(result, undefined, adjusted)).toEqual([]);
  expect(projectBaziSynastry(adjusted, base).totalScore).not.toBe(
    projectBaziSynastry(base, base).totalScore,
  );
  expect(name(adjusted).totalScore).not.toBe(name(base).totalScore);
  const candidate = election(adjusted).candidates[0];
  expect(candidate?.score).not.toBe(election(base).candidates[0]?.score);
  expect(candidate?.ledger.some((l) => l.rule === 'participant_overlay')).toBe(true);
  expect(candidate?.score).toBe(candidate?.ledger.reduce((sum, l) => sum + l.delta, 0));
});

it('consumes BLOCKED natal relations instead of continuing active clash contributions', () => {
  const base = graph();
  const node = base.nodes.find((n) => n.nodeId === 'bazi:b3:relations_zuogong');
  const b3 = node?.payload as unknown as B3RelationsZuogongPayload;
  const relation = b3.relations.find((r) => r.state === 'ACTIVE');
  if (!relation) throw new Error('Fixture requires an active natal relation');
  const adjusted = overlay(base, [
    {
      kind: 'override_edge_state',
      edgeId: relation.edgeId,
      nextState: 'BLOCKED',
      reasonClauseKey: 'private:blocked',
    },
  ]);
  expect(adjusted.edges.find((r) => r.edgeId === relation.edgeId)?.state).toBe('BLOCKED');
  expect(kline(adjusted)).not.toEqual(kline(base));
  expect(name(adjusted).totalScore).not.toBe(name(base).totalScore);
  expect(election(adjusted).candidates[0]?.score).not.toBe(election(base).candidates[0]?.score);
  expect(projectBaziSynastry(adjusted, base)).not.toEqual(projectBaziSynastry(base, base));
});

it('uses the first binding baseline across stacked, cancelled and infinitesimal overlays', () => {
  const base = graph();
  const theme = 'wealth_resource' as const;
  const first = overlay(base, [
    { kind: 'adjust_theme_weight', theme, delta: 0.1, reasonClauseKey: 'private:weight' },
  ]);
  expect(first.overlayBindings?.[0]?.baseThemeWeights).toEqual(base.themeWeights);
  const before = kline(base).annualBars[0]?.domainScores?.wealth ?? NaN;
  expect(kline(first).annualBars[0]?.domainScores?.wealth).toBeCloseTo(
    Math.max(0, Math.min(100, before + Math.tanh(0.1) * 10)),
    1,
  );
  const cancelled = overlay(
    first,
    [{ kind: 'adjust_theme_weight', theme, delta: -0.1, reasonClauseKey: 'private:weight' }],
    'cancel',
  );
  expect(kline(cancelled)).toEqual(kline(base));
  const scaled = overlay(base, [
    { kind: 'scale_theme_weight', theme, factor: 2, reasonClauseKey: 'private:weight' },
  ]);
  expect(kline(scaled).annualBars[0]?.domainScores?.wealth).toBeCloseTo(
    Math.max(0, Math.min(100, before + Math.tanh(base.themeWeights[theme]) * 10)),
    1,
  );
});

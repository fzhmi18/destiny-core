import { applyRuleOverlay, executeDestinyDag, serializeRuleOverlay } from 'destiny-core/graph';
import { baziPlugin } from 'destiny-core/systems/bazi';
import type { RuleOverlay } from 'destiny-core/types';

const base = executeDestinyDag({
  time: {
    localIso: '1990-06-15T12:00:00',
    explicitUtcOffsetMinutes: 480,
    latitudeDeg: 31.2,
    longitudeDeg: 121.5,
  },
  plugins: [baziPlugin],
});
const privateRules: RuleOverlay = {
  schemaVersion: '1.0',
  overlayId: 'master.example',
  lineageName: 'Private demonstration',
  version: '1.0.0',
  targetGraphHash: base.graphHash,
  clauseDefinitions: {
    'private:example.shensha': 'Private lineage interpretation; not a public classical claim.',
  },
  rules: [
    {
      customRuleId: 'custom.shensha',
      targetSystem: 'bazi',
      priority: 10,
      when: { op: 'node_exists', nodeKind: 'ganzhi_pillar', nodeIdPrefix: 'kernel:pillar:day' },
      then: [
        {
          kind: 'emit_derived_node',
          nodeId: 'overlay:master.example:custom.shensha',
          nodeKind: 'private_shensha',
          confidence: 'heuristic',
          clauseKey: 'private:example.shensha',
          payload: { customCoefficient: 1.2 },
          themeTags: ['wealth_resource'],
        },
        {
          kind: 'adjust_theme_weight',
          theme: 'wealth_resource',
          delta: 0.1,
          reasonClauseKey: 'private:example.shensha',
        },
        {
          kind: 'scale_theme_weight',
          theme: 'wealth_resource',
          factor: 1.2,
          reasonClauseKey: 'private:example.shensha',
        },
      ],
    },
  ],
};
export const privateOverlayJson = serializeRuleOverlay(privateRules);
export const overlaidGraph = applyRuleOverlay(base, privateRules);
// Pass privateRules.clauseDefinitions to your presentation/AI lookup separately.
// Keep this file/JSON in the master's own repository, outside the public core package.

import { hashCanonical } from 'destiny-core/kernel';
import type { DestinyGraph, InvariantViolation } from 'destiny-core/graph';
import { calculateTaiyi } from './foundation.js';
import { buildTaiyiGraph } from './graph.js';
import { TaiyiInputSchema, TaiyiRuleProfileSchema } from './profile.js';

export function checkTaiyiInvariants(graph: DestinyGraph): readonly InvariantViolation[] {
  if (!graph.activeSystems.includes('taiyi')) return [];
  const fail = (code: string, ids: readonly string[]): InvariantViolation => ({
    code,
    severity: 'error',
    message: 'Taiyi evidence does not reproduce from canonical L0 time and explicit input/profile.',
    offendingIds: ids,
  });
  try {
    const workbench = graph.nodes.find((n) => n.nodeId === 'taiyi:TY4');
    const input = TaiyiInputSchema.parse(workbench?.payload.input);
    const profile = TaiyiRuleProfileSchema.parse(workbench?.payload.profile);
    const expected = buildTaiyiGraph(calculateTaiyi(graph.timeContext, input, profile));
    const violations: InvariantViolation[] = [];
    for (const n of expected.nodes) {
      const actual = graph.nodes.find((a) => a.nodeId === n.nodeId);
      const prepared =
        graph.mode === 'lite' ? { ...n, ruleRefs: [], clauseKeys: n.clauseKeys.slice(0, 1) } : n;
      if (hashCanonical(actual ?? null) !== hashCanonical(prepared))
        violations.push(fail('INV_TAIYI_REPLAY', [n.nodeId]));
    }
    const owned = graph.nodes.filter((n) => n.systemId === 'taiyi');
    if (owned.length !== expected.nodes.length || graph.edges.some((e) => e.systemId === 'taiyi'))
      violations.push(
        fail(
          'INV_TAIYI_UNEXPECTED_EVIDENCE',
          owned.map((n) => n.nodeId),
        ),
      );
    return violations;
  } catch {
    return [fail('INV_TAIYI_MALFORMED', ['taiyi:TY1', 'taiyi:TY4'])];
  }
}

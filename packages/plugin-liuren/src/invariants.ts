import { hashCanonical } from 'destiny-core/kernel';
import type { DestinyGraph, InvariantViolation } from 'destiny-core/graph';
import { buildLiurenChart } from './chart.js';
import { LiurenRuleProfileSchema } from './profile.js';
import { arrangeGenerals, decorateBranches } from './adornments.js';
import type { LiurenChart } from './types.js';

export function checkLiurenInvariants(graph: DestinyGraph): readonly InvariantViolation[] {
  if (!graph.activeSystems.includes('liuren')) return [];
  const violations: InvariantViolation[] = [];
  const fail = (code: string, message: string) =>
    violations.push({ code, message, severity: 'error' as const, offendingIds: ['liuren:LR1'] });
  for (const id of ['LR1', 'LR2', 'LR3', 'LR4'])
    if (!graph.nodes.some((n) => n.nodeId === `liuren:${id}`)) {
      fail('INV_LIUREN_MISSING_NODE', `Missing ${id}`);
    }
  const foundation = graph.nodes.find((n) => n.nodeId === 'liuren:LR1')?.payload;
  try {
    const raw = foundation?.chart as Record<string, unknown> | undefined;
    if (!raw) throw new Error('Missing foundation chart');
    const profile = LiurenRuleProfileSchema.parse(raw.profile);
    const expected = buildLiurenChart(raw.dayGanzhiIndex as number, raw.offset as number, profile);
    if (hashCanonical(raw) !== hashCanonical(expected))
      fail(
        'INV_LIUREN_CHART_MISMATCH',
        'Chart does not reproduce from day, offset and explicit school profile.',
      );
    if (!validAdornments(expected, foundation)) {
      fail('INV_LIUREN_GENERAL_BIJECTION', 'Twelve generals must form a permutation.');
    }
  } catch {
    fail('INV_LIUREN_INVALID_FOUNDATION', 'Malformed or unresolvable Liuren foundation.');
  }
  return violations;
}
function validAdornments(
  chart: LiurenChart,
  foundation: Readonly<Record<string, unknown>> | undefined,
): boolean {
  const casting = foundation?.casting as { isDaytime?: unknown } | undefined;
  if (typeof casting?.isDaytime !== 'boolean') return false;
  const generals = arrangeGenerals(chart, casting.isDaytime);
  return (
    hashCanonical(generals) === hashCanonical(foundation?.generals) &&
    hashCanonical(decorateBranches(chart, generals)) === hashCanonical(foundation?.branches)
  );
}

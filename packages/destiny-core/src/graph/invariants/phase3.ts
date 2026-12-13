import type { DestinyGraph, InvariantViolation } from '../types.js';

/** Capability checks are independent of the producer and also audit imported/overlaid graphs. */
export function checkPhase3Invariants(graph: DestinyGraph): readonly InvariantViolation[] {
  const violations: InvariantViolation[] = [];
  const fail = (code: string, ids: string[]) =>
    violations.push({ code, severity: 'error', message: code, offendingIds: ids });
  if (
    graph.activeSystems.some((s) => ['liuyao', 'qimen', 'meihua', 'cards'].includes(s)) &&
    !graph.questionDomain
  )
    fail('INV_PHASE3_MISSING_DOMAIN', []);
  checkLiuyao(graph, fail);
  const cards = graph.nodes.filter((n) => n.kind === 'card' && n.systemId === 'cards');
  if (new Set(cards.map((n) => n.payload.cardId)).size !== cards.length)
    fail(
      'INV_CARDS_DUPLICATE_DRAW',
      cards.map((n) => n.nodeId),
    );
  const fengshui = graph.nodes.find((n) => n.nodeId === 'fengshui:chart');
  if (fengshui && !hasLandformLimitation(fengshui.payload.observabilityLimitations))
    fail('INV_FENGSHUI_LANDFORM_LIMIT', ['fengshui:chart']);
  const qimen = graph.nodes.filter((n) => n.systemId === 'qimen' && n.kind === 'palace');
  if (qimen.length) {
    for (const [field, count] of [
      ['earthStems', 9],
      ['heavenStems', 9],
      ['stars', 9],
      ['gates', 8],
      ['spirits', 8],
    ] as const) {
      const values = qimen.flatMap((n) => n.payload[field] as readonly unknown[]);
      if (values.length !== count || new Set(values).size !== count)
        fail(
          'INV_QIMEN_PLATE_CONSERVATION',
          qimen.map((n) => n.nodeId),
        );
    }
  }
  return violations;
}

function checkLiuyao(graph: DestinyGraph, fail: (code: string, ids: string[]) => void) {
  for (const edge of graph.edges.filter((e) => e.systemId === 'liuyao')) {
    checkCapability(graph, edge, fail);
    if (edge.targetNodeId.startsWith('kernel:'))
      fail('INV_LIUYAO_EXTERNAL_IMMUNITY', [edge.edgeId]);
  }
}

function checkCapability(
  graph: DestinyGraph,
  edge: DestinyGraph['edges'][number],
  fail: (code: string, ids: string[]) => void,
) {
  const tier = edge.metadata.tier;
  if (tier === 3) {
    const source = /^liuyao:changed:([1-6])$/.exec(edge.sourceNodeId),
      target = /^liuyao:line:([1-6])$/.exec(edge.targetNodeId);
    if (!source || !target || source[1] !== target[1])
      fail('INV_LIUYAO_CHANGED_CROSS_POSITION', [edge.edgeId]);
  } else if (tier === 2) {
    checkMovingSource(graph, edge, fail);
  } else if (tier !== 1) fail('INV_LIUYAO_UNKNOWN_PERMISSION_TIER', [edge.edgeId]);
}

function checkMovingSource(
  graph: DestinyGraph,
  edge: DestinyGraph['edges'][number],
  fail: (code: string, ids: string[]) => void,
) {
  const source = graph.nodes.find((n) => n.nodeId === edge.sourceNodeId);
  const external = source?.payload.external as { hiddenMoving?: boolean } | undefined;
  if (
    !source ||
    (!source.payload.moving && !external?.hiddenMoving) ||
    !/^liuyao:line:[1-6]$/.test(edge.targetNodeId)
  )
    fail('INV_LIUYAO_MOVING_CAPABILITY', [edge.edgeId]);
}

function hasLandformLimitation(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.some(
      (item: unknown) =>
        typeof item === 'object' &&
        item !== null &&
        'code' in item &&
        item.code === 'UNOBSERVABLE_EXTERNAL_LUANTOU',
    )
  );
}

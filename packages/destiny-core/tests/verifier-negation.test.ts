import { describe, expect, it } from 'vitest';
import {
  executePhase2Dag,
  verifyAiClaims,
  bindGraphQuery,
  type DestinyGraph,
  type GraphEdge,
} from '../src/index.js';

const original = executePhase2Dag({
  time: {
    localIso: '1990-06-15T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31,
    longitudeDeg: 121,
  },
  gender: 'male',
});

function fixture(clash = false, follow = false, retrograde = false): DestinyGraph {
  const branches: Readonly<Record<string, number>> = {
    year: 0,
    month: clash ? 6 : 1,
    day: 2,
    hour: 3,
  };
  const nodes = original.nodes.map((node) => {
    if (node.kind === 'ganzhi_pillar')
      return {
        ...node,
        payload: { ...node.payload, branchIndex: branches[node.nodeId.split(':').at(-1) ?? ''] },
      };
    if (node.nodeId === 'bazi:b5:ziping_pattern')
      return {
        ...node,
        payload: { ...node.payload, category: follow ? 'follow' : 'regular_eight' },
      };
    if (node.nodeId === 'astrology:body:mercury')
      return { ...node, payload: { ...node.payload, retrograde } };
    return node;
  });
  const edge: GraphEdge = {
    edgeId: 'test:clash',
    systemId: 'bazi',
    relationType: 'BRANCH_LIUCHONG',
    sourceNodeId: 'kernel:pillar:year',
    targetNodeId: 'kernel:pillar:month',
    participantNodeIds: ['kernel:pillar:year', 'kernel:pillar:month'],
    state: 'ACTIVE',
    confidence: 'exact',
    weight: 1,
    metadata: {},
    ruleRefs: [],
    clauseKeys: [],
  };
  return bindGraphQuery({
    ...original,
    nodes,
    edges: [
      ...original.edges.filter((e) => e.relationType !== 'BRANCH_LIUCHONG'),
      ...(clash ? [edge] : []),
    ],
  });
}

describe('L5 exact negations and punctuation preserve fail-closed verification', () => {
  it.each(['不构成', '并非', '不是', '无'])('accepts a supported true negative: %s', (prefix) => {
    expect(verifyAiClaims(fixture(), `本盘原局${prefix}子午冲`)[0]?.verified).toBe(true);
  });
  it.each(['不构成', '并非', '不是', '无'])('rejects a false negative: %s', (prefix) => {
    expect(
      verifyAiClaims(fixture(true), `本盘原局${prefix}子午冲`)[0]?.mismatchReasonClauseKey,
    ).toBe('verifier:graph_mismatch');
  });
  it.each(['本盘并非从格', '本盘不是从格'])('checks actual follow category: %s', (text) => {
    expect(verifyAiClaims(fixture(), text)[0]?.verified).toBe(true);
    expect(verifyAiClaims(fixture(false, true), text)[0]?.mismatchReasonClauseKey).toBe(
      'verifier:graph_mismatch',
    );
  });
  it.each(['水星未逆行', '水星无逆行', '水星并非逆行'])(
    'checks explicit retrograde boolean: %s',
    (text) => {
      expect(verifyAiClaims(fixture(), text)[0]?.verified).toBe(true);
      expect(verifyAiClaims(fixture(false, false, true), text)[0]?.mismatchReasonClauseKey).toBe(
        'verifier:graph_mismatch',
      );
    },
  );
  it.each([
    '如果本盘并非从格，本盘不构成子午冲',
    '假设本盘并非从格；水星未逆行',
    '本盘可能不构成子午冲',
    '本盘不一定是从格',
    '若水星逆行，那么本盘并非从格',
  ])('rejects unsupported or conditional prose intact: %s', (text) => {
    const reports = verifyAiClaims(fixture(), text);
    expect(reports).toHaveLength(1);
    expect(reports[0]?.mismatchReasonClauseKey).toBe('verifier:unsupported_statement');
  });
  it('splits comma and semicolon parallel claims while retaining false negatives', () => {
    expect(
      verifyAiClaims(fixture(true), '本盘并非从格，水星未逆行；本盘原局不构成子午冲').map(
        (r) => r.verified,
      ),
    ).toEqual([true, true, false]);
  });
  it('protects punctuation in node IDs and JSON string scalars', () => {
    const node = original.nodes[0];
    if (!node) throw new Error('fixture needs a node');
    const graph = bindGraphQuery({
      ...original,
      nodes: [
        ...original.nodes,
        {
          ...node,
          nodeId: 'test:，；。!?',
          payload: { text: 'comma，semi；。!? and \\"quoted\\"' },
        },
      ],
    });
    const text = `node[test:，；。!?].text = ${JSON.stringify('comma，semi；。!? and \\"quoted\\"')}`;
    expect(verifyAiClaims(graph, text).map((r) => r.verified)).toEqual([true]);
  });
  it('does not prove absent systems or unknown hour from absent facts', () => {
    const graph = bindGraphQuery({
      ...fixture(),
      nodes: original.nodes.filter((n) => n.systemId !== 'bazi' && n.systemId !== 'astrology'),
    });
    expect(
      verifyAiClaims(graph, '本盘并非从格，水星未逆行；本盘不构成子午冲').every((r) => !r.verified),
    ).toBe(true);
  });
  it('checks affirmative counterparts against the same graph facts', () => {
    expect(
      verifyAiClaims(
        fixture(true, true, true),
        '本盘构成子午冲，本盘是从格；本盘为从格。水星逆行',
      ).map((r) => r.verified),
    ).toEqual([true, true, true, true]);
    expect(
      verifyAiClaims(fixture(), '本盘构成子午冲，本盘是从格；水星逆行').every((r) => !r.verified),
    ).toBe(true);
  });
  it('leaves unknown planets and invalid clash pairs unsupported', () => {
    expect(
      verifyAiClaims(fixture(), '未知星未逆行，本盘不构成子丑冲').map(
        (r) => r.mismatchReasonClauseKey,
      ),
    ).toEqual(['verifier:unsupported_statement', 'verifier:unsupported_statement']);
  });
  it('requires an observed hour for a negative about the whole natal chart', () => {
    const graph = bindGraphQuery({
      ...fixture(),
      nodes: fixture().nodes.filter((n) => n.nodeId !== 'kernel:pillar:hour'),
    });
    expect(verifyAiClaims(graph, '本盘不构成子午冲')[0]?.verified).toBe(false);
  });
  it('rejects negation without any evidence nodes', () => {
    expect(
      original.query({
        kind: 'not',
        predicate: { kind: 'has_node', nodeId: 'absent' },
        evidenceNodeIds: [],
      }).matched,
    ).toBe(false);
  });
  it('does not infer negative claims from empty or invalid compared payload fields', () => {
    const nodes = fixture().nodes.map((node) =>
      node.nodeId === 'bazi:b5:ziping_pattern' || node.nodeId === 'kernel:pillar:year'
        ? { ...node, payload: {} }
        : node,
    );
    const graph = bindGraphQuery({ ...fixture(), nodes });
    expect(verifyAiClaims(graph, '本盘并非从格，本盘不构成子午冲').every((r) => !r.verified)).toBe(
      true,
    );
  });
});

import type { GraphPredicate } from '../graph/types.js';

const SLOTS = ['year', 'month', 'day', 'hour'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const PLANETS: Readonly<Record<string, string>> = {
  太阳: 'sun',
  月亮: 'moon',
  水星: 'mercury',
  金星: 'venus',
  火星: 'mars',
  木星: 'jupiter',
  土星: 'saturn',
  天王星: 'uranus',
  海王星: 'neptune',
  冥王星: 'pluto',
};
const field = (
  nodeId: string,
  name: string,
  expected: string | number | boolean,
): GraphPredicate => ({ kind: 'node_field_equals', nodeId, field: name, expected });

/** Deliberately finite grammar. Missing evidence never proves a negative. */
export function parseBooleanFact(text: string): GraphPredicate | null {
  return parseFollowFact(text) ?? parseRetrogradeFact(text) ?? parseClashFact(text);
}

function parseFollowFact(text: string): GraphPredicate | null {
  const follow = /^(?:本盘(?:原局)?)?(并非|不是|是|为)从格$/u.exec(text);
  if (follow) {
    const predicate = field('bazi:b5:ziping_pattern', 'category', 'follow');
    return follow[1] === '是' || follow[1] === '为'
      ? predicate
      : {
          kind: 'any',
          predicates: [
            'regular_eight',
            'jianlu_yuejie',
            'dominant',
            'transform',
            'dual_element',
          ].map((category) => field('bazi:b5:ziping_pattern', 'category', category)),
        };
  }
  return null;
}

function parseRetrogradeFact(text: string): GraphPredicate | null {
  const retrograde = /^(.+?)(未逆行|无逆行|并非逆行|不是逆行|逆行)$/u.exec(text);
  if (retrograde && PLANETS[retrograde[1] ?? ''])
    return field(
      `astrology:body:${PLANETS[retrograde[1] ?? '']}`,
      'retrograde',
      retrograde[2] === '逆行',
    );
  return null;
}

function parseClashFact(text: string): GraphPredicate | null {
  const clash =
    /^(?:本盘(?:原局)?)?(不构成|并非|不是|无|构成)([子丑寅卯辰巳午未申酉戌亥])([子丑寅卯辰巳午未申酉戌亥])冲$/u.exec(
      text,
    );
  if (!clash) return null;
  const first = BRANCHES.indexOf(clash[2] ?? ''),
    second = BRANCHES.indexOf(clash[3] ?? '');
  if (Math.abs(first - second) !== 6) return null;
  const predicate: GraphPredicate = {
    kind: 'any',
    predicates: SLOTS.flatMap((source) =>
      SLOTS.filter((target) => source !== target).map((target) =>
        clashAt(source, target, first, second),
      ),
    ),
  };
  return clash[1] === '构成'
    ? predicate
    : {
        kind: 'not',
        predicate,
        evidenceNodeIds: [
          'bazi:b3:relations_zuogong',
          ...SLOTS.map((slot) => `kernel:pillar:${slot}`),
        ],
      };
}

function clashAt(source: string, target: string, first: number, second: number): GraphPredicate {
  const a = `kernel:pillar:${source}`,
    b = `kernel:pillar:${target}`;
  return {
    kind: 'all',
    predicates: [
      field(a, 'branchIndex', first),
      field(b, 'branchIndex', second),
      {
        kind: 'any',
        predicates: [
          {
            kind: 'has_edge',
            relationType: 'BRANCH_LIUCHONG',
            sourceNodeId: a,
            targetNodeId: b,
            state: 'ACTIVE',
          },
          {
            kind: 'has_edge',
            relationType: 'BRANCH_LIUCHONG',
            sourceNodeId: b,
            targetNodeId: a,
            state: 'ACTIVE',
          },
        ],
      },
    ],
  };
}

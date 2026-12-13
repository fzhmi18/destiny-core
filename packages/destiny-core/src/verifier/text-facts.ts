import type { DestinyGraph, GraphPredicate } from '../graph/types.js';
import { parseBooleanFact } from './negative-facts.js';

const SLOTS: Readonly<Record<string, string>> = { 年: 'year', 月: 'month', 日: 'day', 时: 'hour' };
const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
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
  凯龙: 'chiron',
  莉莉丝: 'lilith',
  北交点: 'north_node',
  南交点: 'south_node',
};
const SIGNS = [
  '白羊',
  '金牛',
  '双子',
  '巨蟹',
  '狮子',
  '处女',
  '天秤',
  '天蝎',
  '射手',
  '摩羯',
  '水瓶',
  '双鱼',
];
const ELEMENTS: Readonly<Record<string, string>> = {
  木: 'wood',
  火: 'fire',
  土: 'earth',
  金: 'metal',
  水: 'water',
};
const SHISHEN: Readonly<Record<string, string>> = {
  比肩: 'bijian',
  劫财: 'jiecai',
  食神: 'shishen',
  伤官: 'shangguan',
  偏财: 'piancai',
  正财: 'zhengcai',
  七杀: 'qisha',
  正官: 'zhengguan',
  偏印: 'pianyin',
  正印: 'zhengyin',
};
const field = (
  nodeId: string,
  path: string,
  expected: string | number | boolean,
): GraphPredicate => ({ kind: 'node_field_equals', nodeId, field: path, expected });
export function parseChineseFact(graph: DestinyGraph, text: string): GraphPredicate | null {
  const pillar =
    /^([年月日时])柱(?:为|是)([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])$/u.exec(text);
  if (pillar)
    return {
      kind: 'all',
      predicates: [
        field(
          `kernel:pillar:${SLOTS[pillar[1] as string]}`,
          'stemIndex',
          STEMS.indexOf(pillar[2] as string),
        ),
        field(
          `kernel:pillar:${SLOTS[pillar[1] as string]}`,
          'branchIndex',
          BRANCHES.indexOf(pillar[3] as string),
        ),
      ],
    };
  const useful = /^(?:主)?用神(?:为|是)([木火土金水])$/u.exec(text);
  if (useful)
    return field(
      'bazi:b6:qiongtong_arbiter',
      'primaryUsefulElement',
      ELEMENTS[useful[1] as string] as string,
    );
  const shishen =
    /^([年月日时])干十神(?:为|是)(比肩|劫财|食神|伤官|偏财|正财|七杀|正官|偏印|正印)$/u.exec(text);
  if (shishen)
    return field(
      'bazi:b2:shishen_siling',
      `pillarShishen.${SLOTS[shishen[1] as string]}.stemShishen`,
      SHISHEN[shishen[2] as string] as string,
    );
  return (
    parseBooleanFact(text) ??
    parseAstrologyFact(text) ??
    parseZiweiFact(graph, text) ??
    parseRelationFact(text) ??
    parseCycleFact(text) ??
    parseFlyingFact(graph, text)
  );
}
function parseAstrologyFact(text: string): GraphPredicate | null {
  const position = /^(.+?)(?:落在|落入|落|在)(.+?)座$/u.exec(text);
  if (position && PLANETS[position[1] as string] && SIGNS.includes(position[2] as string))
    return field(
      `astrology:body:${PLANETS[position[1] as string]}`,
      'sign',
      SIGNS.indexOf(position[2] as string),
    );
  const house = /^(.+?)(?:落在|落入|落|在)第?(\d{1,2})宫$/u.exec(text);
  if (house && PLANETS[house[1] as string])
    return field(`astrology:body:${PLANETS[house[1] as string]}`, 'house', Number(house[2]));
  const aspect = /^(.+?)与(.+?)(?:呈|成)(合相|对分相|三分相|四分相|六分相)$/u.exec(text);
  if (!aspect) return null;
  const a = PLANETS[aspect[1] as string],
    b = PLANETS[aspect[2] as string];
  if (!a || !b) return null;
  const names: Readonly<Record<string, string>> = {
    合相: 'conjunction',
    对分相: 'opposition',
    三分相: 'trine',
    四分相: 'square',
    六分相: 'sextile',
  };
  return bidirectionalEdge('ASPECT', `astrology:body:${a}`, `astrology:body:${b}`, {
    aspect: names[aspect[3] as string] as string,
  });
}
function parseZiweiFact(graph: DestinyGraph, text: string): GraphPredicate | null {
  const transformation = /^(.+?)生年化(禄|权|科|忌)$/u.exec(text);
  if (transformation)
    return field(
      `ziwei:star:${transformation[1]}`,
      'natalTransformation',
      transformation[2] as string,
    );
  const position =
    /^(.+?)(?:落在|落入|在)(命宫|兄弟宫|夫妻宫|子女宫|财帛宫|疾厄宫|迁移宫|交友宫|官禄宫|田宅宫|福德宫|父母宫)$/u.exec(
      text,
    );
  if (!position) return null;
  const name = position[2] === '命宫' ? '命宫' : position[2]?.replace(/宫$/u, '');
  const palace = graph.nodes.find((n) => n.kind === 'ziwei_palace' && n.payload.name === name);
  if (!palace) return { kind: 'has_node', nodeId: 'verifier:missing_palace' };
  return field(`ziwei:star:${position[1]}`, 'palaceIndex', Number(palace.payload.index));
}
function parseRelationFact(text: string): GraphPredicate | null {
  const relation = /^([年月日时])支与([年月日时])支(相冲|六合|相害)$/u.exec(text);
  if (!relation) return null;
  const types: Readonly<Record<string, string>> = {
    相冲: 'BRANCH_LIUCHONG',
    六合: 'BRANCH_LIUHE',
    相害: 'BRANCH_LIUHAI',
  };
  return bidirectionalEdge(
    types[relation[3] as string] as string,
    `kernel:pillar:${SLOTS[relation[1] as string]}`,
    `kernel:pillar:${SLOTS[relation[2] as string]}`,
  );
}
function bidirectionalEdge(
  relationType: string,
  source: string,
  target: string,
  metadata: Readonly<Record<string, string>> = {},
): GraphPredicate {
  return {
    kind: 'any',
    predicates: [
      {
        kind: 'has_edge',
        relationType,
        sourceNodeId: source,
        targetNodeId: target,
        metadata,
        state: 'ACTIVE',
      },
      {
        kind: 'has_edge',
        relationType,
        sourceNodeId: target,
        targetNodeId: source,
        metadata,
        state: 'ACTIVE',
      },
    ],
  };
}
function ganzhiPredicate(
  nodeId: string,
  path: string,
  stem: string,
  branch: string,
): GraphPredicate {
  return {
    kind: 'all',
    predicates: [
      field(nodeId, `${path}.stemIndex`, STEMS.indexOf(stem)),
      field(nodeId, `${path}.branchIndex`, BRANCHES.indexOf(branch)),
    ],
  };
}
function parseCycleFact(text: string): GraphPredicate | null {
  const luck =
    /^大运第(\d{1,2})步(?:为|是)([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])$/u.exec(text);
  if (luck)
    return ganzhiPredicate(
      'bazi:b1:natal_chart',
      `dayun.steps.${Number(luck[1]) - 1}.indices`,
      luck[2] as string,
      luck[3] as string,
    );
  const annual =
    /^(\d{4})年流年(?:为|是)([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])$/u.exec(text);
  if (!annual) return null;
  return {
    kind: 'all',
    predicates: [
      field('bazi:dynamic:target_year', 'gregorianYear', Number(annual[1])),
      ganzhiPredicate(
        'bazi:dynamic:target_year',
        'liunian',
        annual[2] as string,
        annual[3] as string,
      ),
    ],
  };
}
function parseFlyingFact(graph: DestinyGraph, text: string): GraphPredicate | null {
  const fly = /^(.+?宫)飞(禄|权|科|忌)入(.+?宫)$/u.exec(text);
  if (!fly) return null;
  const locate = (palace: string) =>
    graph.nodes.find(
      (n) =>
        n.kind === 'ziwei_palace' &&
        (n.payload.name === palace || `${String(n.payload.name)}宫` === palace),
    );
  const source = locate(fly[1] as string),
    target = locate(fly[3] as string);
  if (!source || !target) return { kind: 'has_node', nodeId: 'verifier:missing_palace' };
  const kinds: Readonly<Record<string, string>> = { 禄: 'lu', 权: 'quan', 科: 'ke', 忌: 'ji' };
  return {
    kind: 'has_edge',
    relationType: 'SIHUA_FLY',
    sourceNodeId: source.nodeId,
    targetNodeId: target.nodeId,
    metadata: { transformation: kinds[fly[2] as string] as string },
  };
}

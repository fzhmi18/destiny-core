import { describe, expect, it } from 'vitest';
import {
  executePhase2Dag,
  verifyAiClaims,
  readPayloadPath,
  type GraphPredicate,
} from '../src/index.js';
const graph = executePhase2Dag({
  time: {
    localIso: '1990-06-15T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31,
    longitudeDeg: 121,
  },
  gender: 'male',
  systemInputs: { bazi: { targetYear: 2024 } },
});
const stems = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
describe('L5 semantic fact families', () => {
  it('grounds useful elements, ten gods and annual and decadal luck in their exact graph fields', () => {
    const useful = graph.nodes.find((n) => n.nodeId === 'bazi:b6:qiongtong_arbiter');
    const elements: Readonly<Record<string, string>> = {
      wood: '木',
      fire: '火',
      earth: '土',
      metal: '金',
      water: '水',
    };
    const gods: Readonly<Record<string, string>> = {
      bijian: '比肩',
      jiecai: '劫财',
      shishen: '食神',
      shangguan: '伤官',
      piancai: '偏财',
      zhengcai: '正财',
      qisha: '七杀',
      zhengguan: '正官',
      pianyin: '偏印',
      zhengyin: '正印',
    };
    const shishen = graph.nodes.find((n) => n.nodeId === 'bazi:b2:shishen_siling');
    const yearGod = String(readPayloadPath(shishen?.payload, 'pillarShishen.year.stemShishen'));
    const natal = graph.nodes.find((n) => n.nodeId === 'bazi:b1:natal_chart');
    const stem = Number(readPayloadPath(natal?.payload, 'dayun.steps.0.indices.stemIndex'));
    const branch = Number(readPayloadPath(natal?.payload, 'dayun.steps.0.indices.branchIndex'));
    const statements = [
      `主用神为${elements[String(useful?.payload.primaryUsefulElement)]}`,
      `年干十神为${gods[yearGod]}`,
      `大运第1步为${stems[stem]}${branches[branch]}`,
      '2024年流年为甲辰',
    ];
    expect(verifyAiClaims(graph, statements.join('。')).map((r) => r.verified)).toEqual([
      true,
      true,
      true,
      true,
    ]);
    expect(
      verifyAiClaims(graph, '2023年流年为甲辰。大运第0步为甲子。').map((r) => r.verified),
    ).toEqual([false, false]);
  });
  it('grounds Ziwei palace and directed flying claims without reversing the source and target', () => {
    const star = graph.nodes.find(
      (n) =>
        n.kind === 'ziwei_star' &&
        n.payload.category === 'major' &&
        !n.payload.borrowed &&
        graph.nodes.find(
          (p) => p.kind === 'ziwei_palace' && p.payload.index === n.payload.palaceIndex,
        )?.payload.name !== '仆役',
    );
    const palace = graph.nodes.find(
      (p) => p.kind === 'ziwei_palace' && p.payload.index === star?.payload.palaceIndex,
    );
    const palaceName = (name: unknown) => (name === '命宫' ? '命宫' : `${String(name)}宫`);
    expect(
      verifyAiClaims(graph, `${String(star?.payload.name)}在${palaceName(palace?.payload.name)}`)[0]
        ?.verified,
    ).toBe(true);
    const fly = graph.edges.find((e) => e.relationType === 'SIHUA_FLY');
    const source = graph.nodes.find((n) => n.nodeId === fly?.sourceNodeId),
      target = graph.nodes.find((n) => n.nodeId === fly?.targetNodeId);
    const kinds: Readonly<Record<string, string>> = { lu: '禄', quan: '权', ke: '科', ji: '忌' };
    const text = `${palaceName(source?.payload.name)}飞${kinds[String(fly?.metadata.transformation)]}入${palaceName(target?.payload.name)}`;
    expect(verifyAiClaims(graph, text)[0]?.verified).toBe(true);
    expect(
      verifyAiClaims(graph, '未知宫飞禄入财帛宫。未知星在命宫。').every((r) => !r.verified),
    ).toBe(true);
  });
  it('grounds a real aspect and rejects incorrect endpoints, metadata and unsupported bodies', () => {
    const names: Readonly<Record<string, string>> = {
      sun: '太阳',
      moon: '月亮',
      mercury: '水星',
      venus: '金星',
      mars: '火星',
      jupiter: '木星',
      saturn: '土星',
      uranus: '天王星',
      neptune: '海王星',
      pluto: '冥王星',
      chiron: '凯龙',
    };
    const aspects: Readonly<Record<string, string>> = {
      conjunction: '合相',
      opposition: '对分相',
      trine: '三分相',
      square: '四分相',
      sextile: '六分相',
    };
    const actual = graph.edges.find(
      (e) => e.relationType === 'ASPECT' && Object.hasOwn(aspects, String(e.metadata.aspect)),
    );
    expect(actual).toBeDefined();
    const a = names[actual?.sourceNodeId.split(':').at(-1) as string],
      b = names[actual?.targetNodeId.split(':').at(-1) as string];
    expect(
      verifyAiClaims(graph, `${a}与${b}呈${aspects[String(actual?.metadata.aspect)]}`)[0]?.verified,
    ).toBe(true);
    expect(
      verifyAiClaims(graph, '未知星与火星呈合相。未知星在白羊座。未知星在第2宫。').every(
        (r) => !r.verified,
      ),
    ).toBe(true);
    const predicate: GraphPredicate = {
      kind: 'has_edge',
      relationType: 'ASPECT',
      sourceNodeId: actual?.sourceNodeId as string,
      targetNodeId: 'missing',
      metadata: { aspect: String(actual?.metadata.aspect) },
    };
    expect(graph.query(predicate).matched).toBe(false);
  });
});

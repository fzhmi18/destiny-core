import type { CanonEntryZh } from '../index.js';
const entries: Record<string, CanonEntryZh> = {};
function add(
  key: `${string}:${string}`,
  source: string,
  summary: string,
  status: 'structural_only' | 'source_verified' | 'pending_collation' = 'structural_only',
) {
  entries[key] = {
    clauseKey: key,
    canonTitle: source,
    publicDomainVerified: true,
    modernSummaryZh: summary,
    interpretationStatus: status,
  };
}
const SOURCES: Record<string, string> = {
  liuyao: '增删卜易·浑天甲子、动变生克冲合等章',
  qimen: '烟波钓叟歌',
  meihua: '梅花易数·卷二',
  cards: '原创牌阵结构规范',
  almanac: '钦定协纪辨方书；Tyme历法适配',
  fengshui: '沈氏玄空学；八宅明镜',
};
const topics: Record<string, readonly [string, string][]> = {
  liuyao: [
    ['chart', '保留本变卦、八宫世应、纳甲、月日与旬空。起卦顺序自下而上。'],
    ['line', '保留爻位、六亲、六神与日月作用状态。'],
    ['response_window', '应期为带触发条件的候选时间窗，不保证事件在该日发生。'],
    ['changed_line', '变爻保留本位，不得越位作用其他爻。'],
    ['permission_stage', '按日月外力、动爻、变爻回头作用三个权限层执行。'],
    ['tier1', '日月可作用动静变伏各爻，诸爻不能反伤日月。'],
    ['tier2', '动爻及暗动爻可生克其他本卦爻，不得生克变爻。'],
    ['tier3', '变爻只对本位动爻回头生克冲合，并记录进退、化空破墓。'],
  ],
  qimen: [
    ['chart', '保留节气三元定局、旬首与转盘结果；尚未校定的流派配置显式拒绝。'],
    ['palace', '三奇六仪、星门神及空亡、马星、墓刑门迫分别记录。'],
  ],
  meihua: [
    ['chart', '以本卦不动之卦为体，动爻所在之卦为用；后续不交换原始体卦。'],
    ['stage', '本、互、变对应初中终，分别比较用卦与原始体卦五行及月令。'],
    ['external_omen', '未观察现场声音、物象与外应，不能把纯数理结果作为外应实证。'],
  ],
  cards: [
    ['chart', '全部抽牌使用可重放种子；当前元素口径仅赋予塔罗小牌四花色，大牌及雷诺曼记为未赋值。'],
    ['card', '保留牌号、位置、牌阵角色及正逆位，雷诺曼不使用逆位。'],
    ['topology', '牌阵关联只表示位置结构，不能据此宣称预测已经得到实证。'],
  ],
  almanac: [
    ['election', '保留逐项加减分、剔除原因、候选数据和完整参与者图快照；评分置信度为启发式。'],
    ['participant_graph_snapshot', '参与者完整图快照与原图哈希共同保留喜用证据的来源。'],
    ['chart', '黄历数值通过历法适配获得，尚未完成逐条《协纪辨方书》版本校勘。'],
    [
      'medical_priority',
      '医疗判断及医生批准的手术时间区间优先，不得延误急诊或必要治疗。本算法不构成手术建议，也不保证母婴结局或人生运势。',
    ],
  ],
  fengshui: [
    ['chart', '住宅元运在立春精确交节时切换；星曜得令另按观察时刻的元运评定。'],
    ['palace', '运、山、向及流年、流月飞星分层保留。'],
    [
      'external_landform',
      '未观测外部山水道路、建筑形势与实测环境，不得仅以理气盘断定真实环境吉凶。',
    ],
  ],
};
for (const [system, rows] of Object.entries(topics))
  for (const [topic, summary] of rows)
    add(`${system}:${topic}`, SOURCES[system] as string, summary);
const images: readonly [string, string][] = [
  ['qian', '乾：天、父、首、金、西北。'],
  ['kun', '坤：地、母、腹、田野、西南。'],
  ['zhen', '震：雷、长男、足、动、东方。'],
  ['xun', '巽：风、长女、股、入、东南。'],
  ['kan', '坎：水、中男、耳、险、北方。'],
  ['li', '离：火、中女、目、明、南方。'],
  ['gen', '艮：山、少男、手、止、东北。'],
  ['dui', '兑：泽、少女、口、悦、西方。'],
];
for (const [code, summary] of images)
  add(`meihua:image.${code}`, SOURCES.meihua as string, summary, 'source_verified');
const elements = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
for (let h = 0; h < 10; h++)
  for (let e = 0; e < 10; e++)
    add(
      `qimen:stem.${h}_${e}`,
      SOURCES.qimen as string,
      `天盘${h}号干（${elements[h]}）加地盘${e}号干（${elements[e]}）的有向结构索引。此条不是完成校勘的古籍克应断辞；甲须按本旬遁仪解释，不得一概替为戊。`,
      'pending_collation',
    );
const stars = ['水', '土', '木', '木', '土', '金', '金', '土', '火'];
for (let m = 1; m <= 9; m++)
  for (let w = 1; w <= 9; w++)
    add(
      `fengshui:pair.${m}_${w}`,
      SOURCES.fengshui as string,
      `山星${m}（${stars[m - 1]}）与向星${w}（${stars[w - 1]}）的有序组合。得令须用观察元运，实际吉凶须结合形势；完整双星古诀尚待逐条校勘。`,
      'pending_collation',
    );
for (const activity of ['marriage', 'opening', 'earthwork', 'moving', 'contract', 'travel'])
  add(
    `almanac:activity.${activity}`,
    SOURCES.almanac as string,
    '宜忌各自保留；参与者喜忌交集、剔除原因与逐项加减分不隐去。',
  );
export const PHASE3_ZH: Readonly<Record<string, CanonEntryZh>> = entries;

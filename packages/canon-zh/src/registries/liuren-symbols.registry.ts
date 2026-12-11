import type { CanonEntryZh } from '../index.js';
import { LIUREN_GENERAL_IMAGES_ZH } from './liuren-matrix.registry.js';
import { LIUREN_PATTERN_NOTES_ZH } from './liuren-pattern-notes.registry.js';

const GENERALS = [
  ['nobleman', '贵人', '尊长、官贵、田土与调停'],
  ['snake', '腾蛇', '惊疑、虚惊与缠绕'],
  ['sparrow', '朱雀', '文书、消息与争辩'],
  ['six_harmony', '六合', '婚姻、交合与合作'],
  ['hook', '勾陈', '牵连、争讼与土地'],
  ['dragon', '青龙', '财物、喜庆与进取'],
  ['sky', '天空', '虚耗、空言与落空'],
  ['tiger', '白虎', '急迫、伤损与威势'],
  ['constant', '太常', '衣食、礼仪与宴会'],
  ['warrior', '玄武', '隐私、遗失与暗昧'],
  ['moon', '太阴', '隐蔽、细密与女性象'],
  ['empress', '天后', '内事、润泽与女性象'],
] as const;
const BRANCHES = [
  ['zi', '子', '水流、幽隐'],
  ['chou', '丑', '田土、库藏'],
  ['yin', '寅', '道路、生发'],
  ['mao', '卯', '门户、舟车'],
  ['chen', '辰', '变动、关隔'],
  ['si', '巳', '炉火、消息'],
  ['wu', '午', '光明、行动'],
  ['wei', '未', '田园、聚积'],
  ['shen', '申', '传送、道路'],
  ['you', '酉', '金器、门户'],
  ['xu', '戌', '印信、库藏'],
  ['hai', '亥', '水泽、隐伏'],
] as const;
const PATTERNS = [
  ['dichuan_sheng', '三传递生'],
  ['dichuan_ke', '三传递克'],
  ['lianzhu', '连珠'],
  ['jinru', '进茹'],
  ['tuiru', '退茹'],
  ['jianchuan', '间传'],
  ['zhuyin', '铸印'],
  ['zhuolun', '斫轮'],
  ['quzhi', '曲直'],
  ['yanshang', '炎上'],
  ['congge', '从革'],
  ['runxia', '润下'],
  ['jiase', '稼穑'],
  ['xuantai', '玄胎'],
  ['sanjiao', '三交'],
  ['youzi', '游子'],
  ['sanguang', '三光'],
  ['longde', '龙德'],
  ['lide', '励德'],
  ['wuyi', '无依'],
  ['due', '度厄'],
  ['wulu', '无禄'],
  ['juesi', '绝嗣'],
  ['bikou', '闭口'],
  ['luowang', '罗网'],
  ['tianwang', '天网'],
  ['huanhuan', '回还'],
  ['xuangai', '轩盖'],
  ['sangui', '三奇'],
  ['liuyi', '六仪'],
  ['gui_mu', '鬼墓'],
  ['jinru_kong', '进茹空亡'],
  ['ta_jiao_kong', '踏脚空亡'],
  ['liuyang', '六阳'],
  ['liuyin', '六阴'],
  ['quangui', '遍地贵人'],
  ['zhanguan', '斩关'],
] as const;
const METHODS = [
  ['zeike', '贼克'],
  ['biyong', '比用'],
  ['shehai', '涉害'],
  ['yaoke', '遥克'],
  ['maoxing', '昴星'],
  ['bieze', '别责'],
  ['bazhuan', '八专'],
  ['fuyin', '伏吟'],
  ['fanyin', '反吟'],
] as const;
function entry(
  key: `liuren:${string}`,
  title: string,
  summary: string,
): readonly [string, CanonEntryZh] {
  return [
    key,
    {
      clauseKey: key,
      canonTitle: '六壬大全·起例与课经',
      publicDomainVerified: true,
      interpretationStatus: 'structural_only',
      modernSummaryZh: `${title}：${summary}`,
    },
  ];
}
export const LIUREN_SYMBOLS_ZH: Readonly<Record<string, CanonEntryZh>> = Object.fromEntries([
  ...GENERALS.flatMap(([g, name, meaning]) =>
    BRANCHES.map(([b, label, image], index) =>
      entry(
        `liuren:general.${g}.${b}`,
        `${name}乘${label}`,
        `古籍乘神象名为${LIUREN_GENERAL_IMAGES_ZH[g]?.[index]}。基础象义为${meaning}；所乘${label}取${image}。具体制化另看课传、旺衰与问事。`,
      ),
    ),
  ),
  ...PATTERNS.map(([code, name]) =>
    entry(
      `liuren:pattern.${code}`,
      name,
      `${LIUREN_PATTERN_NOTES_ZH[code]} 见同键规则证据；结构命中不等于现实吉凶已验证。`,
    ),
  ),
  ...METHODS.map(([code, name]) =>
    entry(
      `liuren:method.${code}`,
      name,
      '九宗门取传法；按四课、克贼、阴阳及特殊盘式逐级裁定，明细见 LR1。',
    ),
  ),
  entry(
    'liuren:host_guest.network',
    '主客关系网',
    '日干为人，日支为宅与所问之事，三传取发端、过程与归宿，年命承载当事人。',
  ),
  entry(
    'liuren:timing.candidates',
    '候选应期',
    '按冲空填实、初末、丁马与年命合冲列候选公历日窗；属于传统推演假说。',
  ),
  entry(
    'liuren:boundary.interpretive',
    '解释边界',
    '结构条件与历法事实可核验，现实结果及尚需语境的百法条目须另证。',
  ),
  entry(
    'liuren:boundary.missing_participant',
    '年命缺失',
    '未提供本命、性别与虚岁时不臆造行年，不推断当事人的年命关系。',
  ),
]);

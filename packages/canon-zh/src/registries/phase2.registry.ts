import type { CanonEntryZh } from '../index.js';
const TOPICS: readonly (readonly [string, string, string])[] = [
  [
    'ziwei:ziwei_topology',
    '紫微斗数全书',
    '十二宫拓扑保留命身宫、命身主、三方四正、夹宫与来因宫。',
  ],
  ['ziwei:ziwei_palace', '紫微斗数全书', '本命宫保留宫干、宫支及所属生活领域。'],
  ['ziwei:ziwei_star', '紫微斗数全书', '借星保留对宫来源与折减系数，不改变主星本位。'],
  [
    'ziwei:ziwei_rule_profile',
    '紫微斗数全书',
    '十干四化按显式表配置，安星算法与四化版本分别记录。',
  ],
  [
    'ziwei:ziwei_pattern_audit',
    '紫微斗数全书',
    '格局候选分别记录成格前提与破格条件，不以单一吉凶遮蔽条件。',
  ],
  ['ziwei:sihua_fly', '紫微斗数全书', '宫干所化星的本位宫为飞化目标，源宫与目标宫同时保留。'],
  ['ziwei:opposite', '紫微斗数全书', '十二宫相隔六位互为对宫，构成本对线。'],
  ['ziwei:trine', '紫微斗数全书', '相隔四位与八位的两宫构成三方拓扑。'],
  [
    'astrology:astrology_chart',
    'Christian Astrology (1647)',
    '命盘保留黄道、实际分宫制、昼夜属性、四轴与福点公式。',
  ],
  [
    'astrology:astrology_body',
    'Christian Astrology (1647)',
    '星体黄经、落座、落宫、速度及太阳光线状态分别记录。',
  ],
  [
    'astrology:astrology_house',
    'Christian Astrology (1647)',
    '宫头、宫主星和宫主星落宫组成飞宫链。',
  ],
  [
    'astrology:astrology_dispositors',
    'Christian Astrology (1647)',
    '定位星链分别记录终极定位星与互相定位的闭环。',
  ],
  ['astrology:astrology_patterns', '项目自编几何标签', '复合相位结构保留各成员与最大误差角。'],
  [
    'astrology:astrology_scores',
    'Christian Astrology (1647), p104',
    '庙、旺、三分、界、面分别计 +5/+4/+3/+2/+1，失势 -5，落陷 -4；按昼夜盘判断三分主星。',
  ],
  [
    'astrology:aspect',
    'Christian Astrology (1647)',
    '相位分别记录参与星体、精确误差及入相或出相。',
  ],
  ['astrology:dispositor', 'Christian Astrology (1647)', '定位星有向边指向所落星座的守护星。'],
  ['astrology:receives_domicile', 'Christian Astrology (1647)', '守护星接纳落在其庙位的星体。'],
  [
    'astrology:mutual_reception',
    'Christian Astrology (1647)',
    '两颗星分别落入对方的庙位，保留双向互容关系。',
  ],
  [
    'synthesis:domain_evidence',
    '项目自编证据协议',
    '八大领域证据保留原体系、原始节点与实际时间区间。',
  ],
  [
    'synthesis:corroborates',
    '项目自编证据协议',
    '同一维度、同向且时间交集有效的跨体系证据构成互证。',
  ],
  ['synthesis:complements', '项目自编证据协议', '不同维度提供补充信息，原始断言分别保留。'],
  [
    'synthesis:conflicts_with',
    '项目自编证据协议',
    '同一维度的相反证据明确标记冲突，禁止通过均值抹平。',
  ],
  [
    'verifier:unsupported_statement',
    '项目自编证据协议',
    '声明不在当前支持的事实语法范围内，保持未核验状态。',
  ],
  ['verifier:graph_mismatch', '项目自编证据协议', '图谱未找到满足该断言的事实。'],
  ['verifier:confidence_inflation', '项目自编证据协议', '声明置信度超过所引用证据的置信度。'],
];
export const PHASE2_ZH: Readonly<Record<string, CanonEntryZh>> = Object.fromEntries(
  TOPICS.map(([clauseKey, canonTitle, modernSummaryZh]) => [
    clauseKey,
    {
      clauseKey: clauseKey as CanonEntryZh['clauseKey'],
      canonTitle,
      modernSummaryZh,
      publicDomainVerified: true,
    },
  ]),
);
export const ZIWEI_CLASSICAL_ZH: Readonly<Record<string, CanonEntryZh>> = {
  'ziwei:canon.lu_ma': {
    clauseKey: 'ziwei:canon.lu_ma',
    canonTitle: '紫微斗数全书·卷一·太微赋',
    classicalExcerpt: '日月最嫌反背，禄马最喜交驰。',
    modernSummaryZh: '先核对日月宫位及禄马实际拓扑，再检查空亡与破局条件。',
    publicDomainVerified: true,
  },
  'ziwei:canon.fu_bi': {
    clauseKey: 'ziwei:canon.fu_bi',
    canonTitle: '紫微斗数全书·卷一·太微赋',
    classicalExcerpt: '辅弼夹帝为上品。',
    modernSummaryZh: '要求紫微本位及左右两邻宫夹辅结构，保留煞忌破局证据。',
    publicDomainVerified: true,
  },
  'ziwei:canon.miao_wang': {
    clauseKey: 'ziwei:canon.miao_wang',
    canonTitle: '紫微斗数全书·卷一·太微赋',
    classicalExcerpt: '星临庙旺，再观生克之机。',
    modernSummaryZh: '亮度不能替代组合、四化和制化条件。',
    publicDomainVerified: true,
  },
};
const ASPECT_NAMES = [
  'conjunction',
  'sextile',
  'square',
  'trine',
  'opposition',
  'semisextile',
  'semisquare',
  'quintile',
  'sesquisquare',
  'biquintile',
  'quincunx',
];
const HOUSE_NAMES = [
  '自我',
  '资源',
  '学习',
  '家庭',
  '创作',
  '服务',
  '伴侣',
  '共有资源',
  '远行',
  '事业',
  '盟友',
  '隐退',
];
export const ASTROLOGY_GEOMETRY_LABELS_ZH: Readonly<Record<string, CanonEntryZh>> =
  Object.fromEntries([
    ...HOUSE_NAMES.map((name, i) => [
      `astrology:house.${i + 1}`,
      {
        clauseKey: `astrology:house.${i + 1}` as const,
        canonTitle: 'Christian Astrology (1647)·项目自编标签',
        modernSummaryZh: `第${i + 1}宫：${name}。保留宫头与宫主星事实。`,
        publicDomainVerified: true,
      },
    ]),
    ...ASPECT_NAMES.map((name) => [
      `astrology:aspect.${name}`,
      {
        clauseKey: `astrology:aspect.${name}` as const,
        canonTitle: '项目自编相位几何标签',
        modernSummaryZh: `${name}：保留精确误差角与相对运动。`,
        publicDomainVerified: true,
      },
    ]),
  ]);
const BODIES = [
  ['sun', '太阳'],
  ['moon', '月亮'],
  ['mercury', '水星'],
  ['venus', '金星'],
  ['mars', '火星'],
  ['jupiter', '木星'],
  ['saturn', '土星'],
  ['uranus', '天王星'],
  ['neptune', '海王星'],
  ['pluto', '冥王星'],
  ['chiron', '凯龙'],
  ['north_node', '北交点'],
  ['south_node', '南交点'],
  ['lilith', '莉莉丝'],
] as const;
export const ASTROLOGY_LABELS_ZH: Readonly<Record<string, CanonEntryZh>> = Object.fromEntries(
  BODIES.map(([id, label]) => [
    `astrology:body.${id}`,
    {
      clauseKey: `astrology:body.${id}` as const,
      canonTitle: '项目自编星体位置标签',
      modernSummaryZh: `${label}的计算黄经、落座与落宫。`,
      publicDomainVerified: true,
    },
  ]),
);

import { MANSIONS_28 } from 'destiny-core/primitives';
import type { CanonEntryZh } from '../index.js';
const stars = [
  'sun',
  'moon',
  'jupiter',
  'mars',
  'saturn',
  'venus',
  'mercury',
  'rahu',
  'ketu',
  'yuebei',
  'ziqi',
];
const labels = ['日', '月', '木', '火', '土', '金', '水', '罗睺', '计都', '月孛', '紫气'];
const palaces = [
  'life',
  'wealth',
  'siblings',
  'property',
  'children',
  'servants',
  'spouse',
  'illness',
  'travel',
  'career',
  'fortune',
  'appearance',
];
const palaceLabels = ['命', '财', '兄', '田', '男', '奴', '妻', '疾', '迁', '官', '福', '相'];
const roles = [
  'tianlu',
  'tianan',
  'tianfu',
  'tianhao',
  'tianyin',
  'tiangui',
  'tianxing',
  'tianyin_seal',
  'tianqiu',
  'tianquan',
];
const roleLabels = ['天禄', '天暗', '天福', '天耗', '天荫', '天贵', '天刑', '天印', '天囚', '天权'];
const sequence = [
  'mars',
  'yuebei',
  'jupiter',
  'venus',
  'saturn',
  'moon',
  'mercury',
  'ziqi',
  'ketu',
  'rahu',
];
const patterns = [
  'junchen_qinghui',
  'wenwu_liangquan',
  'shuimu_qingqi',
  'jinshui_xianghan',
  'riyue_jiaming',
  'luma_tongxiang',
  'huoluo_jiaming',
  'jingui_jiari',
  'shangguan_fanzhu',
];
const patternLabels = [
  '君臣庆会',
  '文武两全',
  '水木清奇',
  '金水相涵',
  '日月夹命',
  '禄马同乡',
  '火罗夹命',
  '金鬼夹日',
  '伤官犯主',
];
function entry(
  key: `${string}:${string}`,
  summary: string,
  status: CanonEntryZh['interpretationStatus'] = 'structural_only',
): CanonEntryZh {
  return {
    clauseKey: key,
    canonTitle: '果老星宗·十一曜定格／诸星起例',
    publicDomainVerified: true,
    interpretationStatus: status,
    modernSummaryZh: summary,
  };
}
/** Landing keys are a complete index; uncollated prose is explicitly unavailable. */
export const QIZHENG_ZH: Readonly<Record<string, CanonEntryZh>> = Object.fromEntries([
  ...stars.flatMap((s, i) =>
    palaces.map((p, j) => {
      const key = `qizheng:placement.${s}.${p}` as const;
      return [
        key,
        entry(
          key,
          `${labels[i]}落${palaceLabels[j]}宫：记录宫主、度主、同宫曜及恩用仇难；本条古籍具体断语待校勘，不输出固定吉凶。`,
          'pending_collation',
        ),
      ];
    }),
  ),
  ...stars.flatMap((s, i) =>
    MANSIONS_28.map((m) => {
      const key = `qizheng:mansion.${s}.${m.code}` as const;
      return [
        key,
        entry(
          key,
          `${labels[i]}躔${m.code}：按已配置宿界读取入宿度分秒；原文解释待校勘，宿名索引不等于天文边界已核准。`,
          'pending_collation',
        ),
      ];
    }),
  ),
  ...Array.from({ length: 10 }, (_, stem) =>
    roles.map((role, r) => {
      const key = `qizheng:huayao.${stem}.${role}` as const;
      return [
        key,
        entry(
          key,
          `年干索引${stem}的${roleLabels[r]}为${sequence[(stem + r) % 10]}。采用十干化曜正格；用户覆盖表时以图中完整配置与来源为准。`,
          'source_verified',
        ),
      ];
    }),
  ).flat(),
  ...patterns.map((p, i) => {
    const key = `qizheng:pattern.${p}` as const;
    return [
      key,
      entry(
        key,
        `${patternLabels[i]}：详见插件声明式规则审计。结构候选不等于完整成格；待校勘的条件不自动命中。`,
      ),
    ];
  }),
  ...(
    [
      [
        'qizheng:boundary.pending_collation',
        '宿度精表、紫气标准历元、洞微起限与竹罗异说等待校勘项目必须逐项公开；不可用缺值推定吉凶。',
      ],
      [
        'qizheng:relations.en_yong_chou_nan',
        '生我为恩，同我或我克为用，克我为仇；克恩或直伤主为难。同一星允许多个关系标签，须同时审视宫主与度主。',
      ],
      [
        'qizheng:geometry.contacts',
        '同宫、同度、对冲、三方采用显式容差；这些是几何关系，不直接保证古籍断语或现实事件。',
      ],
    ] as const
  ).map(([key, summary]) => [key, entry(key, summary)]),
]);

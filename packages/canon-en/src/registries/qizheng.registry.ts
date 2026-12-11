import { MANSIONS_28 } from 'destiny-core/primitives';
import type { CanonEntryEn } from '../index.js';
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
function entry(
  key: `${string}:${string}`,
  term: string,
  summary: string,
  status: CanonEntryEn['interpretationStatus'] = 'structural_only',
): CanonEntryEn {
  return {
    clauseKey: key,
    sourceWorkEn: 'Guolao Xingzong: Eleven Luminaries and Star Rules',
    publicDomainVerified: true,
    termEn: term,
    summaryEn: summary,
    interpretationStatus: status,
  };
}
export const QIZHENG_EN: Readonly<Record<string, CanonEntryEn>> = Object.fromEntries([
  ...stars.flatMap((s) =>
    palaces.map((p) => {
      const key = `qizheng:placement.${s}.${p}` as const;
      return [
        key,
        entry(
          key,
          `${s} in ${p}`,
          'Inspect palace ruler, mansion ruler, occupants and directed element relations. The specific classical interpretation is pending collation.',
          'pending_collation',
        ),
      ];
    }),
  ),
  ...stars.flatMap((s) =>
    MANSIONS_28.map((m) => {
      const key = `qizheng:mansion.${s}.${m.code}` as const;
      return [
        key,
        entry(
          key,
          `${s} in ${m.code}`,
          'Use explicit calibrated boundaries for the mansion offset. This index does not establish a historical boundary table or a life prediction.',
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
          `Stem ${stem}: ${role}`,
          `The standard transformation is ${sequence[(stem + r) % 10]}. A caller override takes precedence and is preserved in graph evidence.`,
          'source_verified',
        ),
      ];
    }),
  ).flat(),
  ...patterns.map((p) => {
    const key = `qizheng:pattern.${p}` as const;
    return [
      key,
      entry(
        key,
        p,
        'Consult the declarative rule audit. Structural candidates are not complete classical adjudications; uncollated predicates do not match automatically.',
      ),
    ];
  }),
  ...(
    [
      [
        'qizheng:boundary.pending_collation',
        'Pending collation',
        'Historical mansion boundaries, standard Ziqi epoch and disputed starting-age and three-limit rules are explicitly unavailable until calibrated.',
      ],
      [
        'qizheng:relations.en_yong_chou_nan',
        'Directed elemental roles',
        'En generates the core; Yong is the same element or controlled by the core; Chou controls the core; Nan controls its benefactor or directly harms it. Labels may overlap.',
      ],
      [
        'qizheng:geometry.contacts',
        'Configured contacts',
        'Conjunction, opposition and trine use explicit orbs. Geometric contact does not guarantee a classical verdict or an actual event.',
      ],
    ] as const
  ).map(([key, term, summary]) => [key, entry(key, term, summary)]),
]);

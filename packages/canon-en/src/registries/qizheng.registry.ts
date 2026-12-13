import { mansionSummary, palaceSummary } from './qizheng-interpretation.registry.js';
import { MANSIONS_28 } from 'destiny-core/primitives';
import type { RawCanonEntryEn } from '../index.js';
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
  status: RawCanonEntryEn['interpretationStatus'] = 'structural_only',
  synthesized = false,
): RawCanonEntryEn {
  return {
    clauseKey: key,
    sourceWorkEn: 'Guolao Xingzong: Eleven Luminaries and Star Rules',
    termEn: term,
    summaryEn: summary,
    interpretationStatus: status,
    ...(synthesized
      ? {
          sourceBook: 'destiny-core Qizheng Structural Commentary; Guolao Xingzong terminology',
          eraOrAuthor: 'destiny-core Project Authors',
          editionNote:
            'Original English synthesis of symbolic roles; no classical verdict or quotation',
          licenseBasis: 'original_synthesis' as const,
        }
      : {}),
  };
}
export const QIZHENG_EN: Readonly<Record<string, RawCanonEntryEn>> = Object.fromEntries([
  ...stars.flatMap((s) =>
    palaces.map((p) => {
      const key = `qizheng:placement.${s}.${p}` as const;
      return [key, entry(key, `${s} in ${p}`, palaceSummary(s, p), 'structural_only', true)];
    }),
  ),
  ...stars.flatMap((s) =>
    MANSIONS_28.map((m) => {
      const key = `qizheng:mansion.${s}.${m.code}` as const;
      return [key, entry(key, `${s} in ${m.code}`, mansionSummary(s, m), 'structural_only', true)];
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

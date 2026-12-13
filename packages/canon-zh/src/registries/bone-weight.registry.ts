import type { CanonEntryZh } from '../index.js';
const entries: Record<string, CanonEntryZh> = {};
for (let qian = 21; qian <= 71; qian++) {
  const key = `bone_weight:verse.${qian}` as const;
  entries[key] = {
    clauseKey: key,
    canonTitle: `称骨歌${qian}钱`,
    modernSummaryZh:
      '先核对农历年、闰月规则、日界和四项整数钱数。1946年竹林本的歌诀不按性别拆分；21钱为底本缺文，其余可通过异步条文加载器读取独立转录。',
    sourceBook: 'Da Zazi Bu Qiu Ren',
    eraOrAuthor: 'Anonymous; Zhulin printing 1946',
    editionNote:
      'NTUL-9900007270, PDF pp.15-21. Ji Chou=8, Gui Hai=7 retained. Punctuation added; historical assertions are not factual predictions.',
    licenseBasis: 'original_synthesis',
    interpretationStatus: 'structural_only',
    editionTextStatus: qian === 21 ? 'witness_omission' : 'collated_transcription',
    observabilityLimitations: [
      'SYMBOLIC_RULES_NOT_EMPIRICAL',
      'HISTORICAL_VERSES_NOT_PERSONAL_PREDICTIONS',
    ],
    sourceEvidence: {
      url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NTUL-9900007270/reader',
      edition: 'Zhulin 1946; NTUL-9900007270',
      locator: 'PDF pp.15-21',
      collationNote:
        'Independent scan transcription. Verse 21 is absent. No gender-specific verse invented.',
    },
  };
}
export const BONE_WEIGHT_ZH = entries;

import type { CanonEntryEn } from '../index.js';
const entries: Record<string, CanonEntryEn> = {};
for (let qian = 21; qian <= 71; qian++) {
  const key = `bone_weight:verse.${qian}` as const;
  entries[key] = {
    clauseKey: key,
    sourceWorkEn: 'Bone-weight verses, Zhulin 1946 witness',
    termEn: `Bone weight ${qian} qian`,
    summaryEn:
      'Check lunar year, leap-month policy, day boundary and four integer weights. The 1946 witness has shared verses for both genders. Its 21-qian verse is absent; other transcriptions load asynchronously.',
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
export const BONE_WEIGHT_EN = entries;

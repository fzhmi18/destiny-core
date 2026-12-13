import type { CanonEntryEn } from '../index.js';
const entries: Record<string, CanonEntryEn> = {};
const names = [
  'Kongming figure 1',
  'Kongming figure 2',
  'Kongming figure 3',
  'Kongming figure 4',
  'Kongming figure 5',
  'Kongming figure 6',
  'Kongming figure 7',
  'Kongming figure 8',
  'Kongming figure 9',
  'Kongming figure 10',
  'Kongming figure 11',
  'Kongming figure 12',
  'Kongming figure 13',
  'Kongming figure 14',
  'Kongming figure 15',
  'Kongming figure 16',
  'Kongming figure 17',
  'Kongming figure 18',
  'Kongming figure 19',
  'Kongming figure 20',
  'Kongming figure 21',
  'Kongming figure 22',
  'Kongming figure 23',
  'Kongming figure 24',
  'Kongming figure 25',
  'Kongming figure 26',
  'Kongming figure 27',
  'Kongming figure 28',
  'Kongming figure 29',
  'Kongming figure 30',
  'Kongming figure 31',
  'Kongming figure 32',
];
for (let index = 0; index < names.length; index++) {
  const key = `kongming:gua.${index + 1}` as const;
  entries[key] = {
    clauseKey: key,
    sourceWorkEn: 'Kongming figures, Huiwentang 1919 witness',
    termEn: names[index] ?? '',
    summaryEn:
      'Edition-specific ordinal, name and grade. A symbolic classification is not an observed outcome.',
    sourceBook: 'Kongming figures in the 1919 household handbook',
    eraOrAuthor: 'Anonymous; attributed traditionally to Zhuge Liang',
    editionNote: 'Independent name and grade collation; original structural commentary v1.',
    licenseBasis: 'original_synthesis',
    interpretationStatus: 'structural_only',
    sourceEvidence: {
      url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
      edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
      locator: 'PDF pages 63-69',
      collationNote:
        '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
    },
  };
}
entries['kongming:grade.shang_shang'] = {
  clauseKey: 'kongming:grade.shang_shang',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'shang_shang',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.shang_ping'] = {
  clauseKey: 'kongming:grade.shang_ping',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'shang_ping',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.xia_ping'] = {
  clauseKey: 'kongming:grade.xia_ping',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'xia_ping',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.shang_zhong'] = {
  clauseKey: 'kongming:grade.shang_zhong',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'shang_zhong',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.xia_xia'] = {
  clauseKey: 'kongming:grade.xia_xia',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'xia_xia',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.ping_ping'] = {
  clauseKey: 'kongming:grade.ping_ping',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'ping_ping',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.shang_ji'] = {
  clauseKey: 'kongming:grade.shang_ji',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'shang_ji',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.zhong_ji'] = {
  clauseKey: 'kongming:grade.zhong_ji',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'zhong_ji',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.da_ji'] = {
  clauseKey: 'kongming:grade.da_ji',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'da_ji',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.xia_ji'] = {
  clauseKey: 'kongming:grade.xia_ji',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'xia_ji',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.xia_xiong'] = {
  clauseKey: 'kongming:grade.xia_xiong',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'xia_xiong',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.zhong_ping'] = {
  clauseKey: 'kongming:grade.zhong_ping',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'zhong_ping',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
entries['kongming:grade.bu_ji'] = {
  clauseKey: 'kongming:grade.bu_ji',
  sourceWorkEn: 'destiny-core v1.3 structural reading framework',
  termEn: 'bu_ji',
  summaryEn:
    'A grade code in the 1919 witness, for edition classification and cultural reflection.',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: 'Record the question and real circumstances.',
    evidence: 'Verify edition, glyphs and arithmetic first.',
    reflection: 'Separate symbolic associations from observed facts.',
    action: 'Compare feasible actions using real evidence.',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
export const KONGMING_EN = entries;

import type { CanonEntryZh } from '../index.js';
const entries: Record<string, CanonEntryZh> = {};
const names = [
  '星震',
  '從隔',
  '曲直',
  '潤下',
  '災正',
  '稼穡',
  '進求',
  '進寶',
  '獲安',
  '遂心',
  '災散',
  '上進',
  '暗昧',
  '安靜',
  '阻折',
  '保安',
  '喜至',
  '保命',
  '猶豫',
  '豐稔',
  '得祿',
  '明顯',
  '祐福',
  '凝滯',
  '顯達',
  '福源',
  '太平',
  '顛險',
  '開發',
  '英揚',
  '無數',
  '光明',
];
for (let index = 0; index < names.length; index++) {
  const key = `kongming:gua.${index + 1}` as const;
  entries[key] = {
    clauseKey: key,
    canonTitle: names[index] ?? '',
    modernSummaryZh:
      '本条定位会文堂1919年本卦序、卦名与等级。等级只表示该版本的象征分类；不构成现实结果。',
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
  canonTitle: '上上',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '上平',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '下平',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '上中',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '下下',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '平平',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '上吉',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '中吉',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '大吉',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '下吉',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '下凶',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '中平',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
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
  canonTitle: '不吉',
  modernSummaryZh: '会文堂1919年本等级标识，仅供版本分类与文化反思。',
  sourceBook: 'destiny-core v1.3 structural reading framework',
  eraOrAuthor: 'destiny-core project authors',
  editionNote:
    'Original structural guidance, version 1. No ancient text or modern commentary copied.',
  licenseBasis: 'original_synthesis',
  interpretationStatus: 'structural_only',
  observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL'],
  readingFramework: {
    context: '记录问题与实际背景。',
    evidence: '先核验底本、字形与计算过程。',
    reflection: '区分象征联想与可观察事实。',
    action: '自行比较可行行动及其现实证据。',
  },
  sourceEvidence: {
    url: 'https://taiwanebook.ncl.edu.tw/zh-tw/book/NCL-003877387/reader',
    edition: '1919 Huiwentang, Xiamen; NCL-003877387 v.1',
    locator: 'PDF pages 63-69',
    collationNote:
      '32 names, grades and top-to-bottom coin faces independently read from the scan. No modern commentary copied. Grade differences from modern reprints retained.',
  },
};
export const KONGMING_ZH = entries;

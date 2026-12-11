import { readFileSync, writeFileSync } from 'node:fs';
import { DEFAULT_ORTHODOX_PROFILE } from '../packages/destiny-core/dist/types/index.js';
const profile = DEFAULT_ORTHODOX_PROFILE;
const rows = [];
function add(
  caseId,
  system,
  sourceBook,
  sourceSection,
  input,
  summary,
  url,
  locator,
  limitations = [],
) {
  rows.push({
    caseId,
    system,
    sourceBook,
    sourceSection,
    input,
    ruleProfile: profile,
    classicalOutcomeSummary: summary,
    modernTags: [system, 'historical_report_unverified'],
    provenance: {
      sourceUrl: url,
      edition: 'Original classical text; online transcription accessed 2026-12-11',
      locator,
      transcriptionStatus: 'transcribed',
      rights: 'public_domain_original',
      limitations,
    },
  });
}
const source = JSON.parse(
  readFileSync(
    new URL('../packages/destiny-core/tests/fixtures/liuyao-classical-186.json', import.meta.url),
  ),
);
for (const c of source.cases) {
  add(
    `zengshan:2572918:L${c.sourceLine}`,
    'liuyao',
    '增删卜易',
    c.section,
    { kind: 'liuyao_plate', monthBranch: c.monthBranch, dayGanzhi: c.dayGanzhi, lines: c.values },
    c.sourceLine === 1058
      ? '原书记卯日得信，乙未日父归；本库不独立验证历史应验。'
      : '本批仅转录原书排盘与问事，未转录应验段；不得作为已标注结果训练样本。',
    'https://zh.wikisource.org/w/index.php?oldid=2572918&title=增刪卜易',
    `${c.section}; line ${c.sourceLine}; ${c.sourceContext}; source SHA256 ${source.sourceTextSha256}`,
    [
      'No full historical date: explicit printed month/day only.',
      'No independently verified historical outcome.',
    ],
  );
  if (c.sourceLine !== 1058) rows.at(-1).provenance.transcriptionStatus = 'printed_plate_only';
}
const stems = '甲乙丙丁戊己庚辛壬癸',
  branches = '子丑寅卯辰巳午未申酉戌亥';
const gz = (s) =>
  Array.from({ length: 60 }, (_, i) => i).find(
    (i) => stems[i % 10] === s[0] && branches[i % 12] === s[1],
  );
for (const [id, chapter, four, summary] of [
  [
    '01',
    '上篇·源流',
    ['戊戌', '庚申', '癸亥', '乙卯'],
    '原书述乡榜出身，仕至黄堂，家族科第相续，寿过九旬。',
  ],
  [
    '02',
    '上篇·源流',
    ['甲子', '丙寅', '己巳', '辛未'],
    '原书以天地顺生解释科甲、仕宦与家族延续，记寿至九旬。',
  ],
  ['03', '上篇·形象', ['丙寅', '甲午', '丙午', '己丑'], '原书述湿土化火之烈，科甲连登，仕至郡守。'],
  [
    '04',
    '上篇·形象',
    ['丁卯', '丙午', '丙午', '庚寅'],
    '原书述行伍出身，军功升迁，庚子运遇甲子年殁于军中。',
  ],
])
  add(
    `ditian:${id}`,
    'bazi',
    '滴天髓阐微',
    chapter,
    { kind: 'bazi_pillars', pillars: four.map(gz) },
    summary,
    id < '03'
      ? 'https://www.001h.cn/dianji/滴天髓阐微/第1段/'
      : 'https://83943.cn/index/guji/read?cid=429&id=6',
    `${chapter}; printed pillars ${four.join(' ')}`,
    ['Printed pillars only: no invented birth date, siling or dayun start.'],
  );
add(
  'lilly:1647:p240',
  'astrology',
  'Christian Astrology',
  'Book II, chapters XLII–XLIII, pp.240–242',
  {
    kind: 'astrology_instant',
    originalDate: '1645-04-07 14:15 Julian',
    calendar: 'julian',
    clock: 'local_mean_time',
    time: {
      localIso: '1645-04-17T14:15:00',
      explicitUtcOffsetMinutes: -0.512,
      latitudeDeg: 51.5,
      longitudeDeg: -0.128,
      useTrueSolarTime: false,
      disableChinaDst: true,
    },
  },
  'Lilly reports a male child and a delivery on 11 July following the question. This is a historical claim, not clinical evidence.',
  'https://theemeraldtablet.com/books/lilly-christian-astrology-1647/book-2-chapter-43/',
  '1647 pp.240–242; figure date in chapter XLII: 7 April 1645, 2:15 P.M.; outcome in XLIII',
  [
    'Julian date converted by +10 days.',
    'London 51.5/-0.128 is an explicit approximate location; LMT offset longitude*4.',
    'Modern ephemeris and Placidus reconstruction, not a facsimile of printed planetary positions.',
    'No medical predictions may be generated from this record.',
  ],
);
for (const [id, section, period, sittingDegrees, summary] of [
  [
    'zhang',
    '常州张姓祖墓',
    1,
    15,
    '原书同时记次房财丁旺与主人自述资产从百万至半百；不可合并为单一全宅发财标签。',
  ],
  ['yang', '杨姓祖墓', 1, 330, '原书记科甲、财富与人丁延续；沈注认为形势和一运条件共同相关。'],
  [
    'sun',
    '无锡石塘湾孙姓祖墓',
    2,
    0,
    '原书记早期由卖糖至富裕、后代资产与人丁减少；沈注另记六运大败。',
  ],
])
  add(
    `shenshi:${id}`,
    'fengshui',
    '沈氏玄空学',
    `卷三·阴宅秘断·${section}`,
    { kind: 'fengshui_period', period, sittingDegrees, chartMethod: 'xiagua' },
    summary,
    'https://www.diancangwang.cn/xuanxuewushu/f6f37803664b/d606b59a5a25.html',
    section,
    [
      'Period only: representative mid-period storage date is not the construction date.',
      'No measured bearing: printed mountain center assumed.',
      'External landform is unobserved by the engine.',
    ],
  );
writeFileSync(
  new URL('../packages/rag-cases/data/seeds.json', import.meta.url),
  JSON.stringify(rows, null, 2) + '\n',
);
console.log(`Frozen ${rows.length} explicitly sourced seeds.`);

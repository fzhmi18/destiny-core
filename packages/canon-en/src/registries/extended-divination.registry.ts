import type { RawCanonEntryEn } from '../index.js';
const entries: Record<string, RawCanonEntryEn> = {};
function add(
  key: `${string}:${string}`,
  title: string,
  summary: string,
  source = 'destiny-core v1.3 original structural specification',
) {
  entries[key] = {
    clauseKey: key,
    sourceWorkEn: source,
    termEn: title,
    summaryEn: summary,
    sourceBook: source,
    eraOrAuthor: 'destiny-core Project Authors',
    editionNote:
      'Independently authored structural summary; no modern commentary or legacy corpus copied.',
    licenseBasis: 'original_synthesis',
    interpretationStatus: 'structural_only',
  };
}
const tarotSpreads: Readonly<Record<string, string>> = {
  single: 'One focus card.',
  three: 'Past, present and future.',
  love: 'Self, other, bond, challenge and potential.',
  career: 'Current state, strength, obstacle, resource, action and outcome.',
  decision: 'Two distinct options, each with benefit and cost; six cards.',
  celtic:
    'Ten positions: present, crossing, foundation, past, crown, future, self, environment, hopes/fears and outcome.',
  chakra: 'Seven symbolic centers, root through crown; no physiological claims.',
  year: 'Twelve calendar month roles, January through December.',
  mindBodySpirit: 'Mind, body and spirit as symbolic roles.',
  horseshoe: 'Past, present, hidden influence, obstacle, environment, advice and outcome.',
  holyTriangle: 'Cause, process and result.',
  universal: 'Present, past influence, future influence, advice and outcome.',
  fourElements: 'Fire, water, air, earth and integration.',
  hexagram: 'Self, other, past, future, obstacle, support and center; seven cards.',
  relationship: 'Self and other thought, feeling and action; six cards with three mirrored pairs.',
  wealth: 'Resources, income, expense, opportunity and action.',
  problemSolving: 'Problem, cause, obstacle, solution and next step.',
  twelveHouses: 'Twelve distinct astrological house roles, not calendar month roles.',
};
const lenormandSpreads: Readonly<Record<string, string>> = {
  single: 'One focus card.',
  three: 'Past, present and future.',
  five: 'Context, cause, focus, development and outcome.',
  relationship: 'Self, other, connection, challenge and potential; five cards.',
  decision: 'Two options, each with path and outcome; six cards.',
  nine: 'Three by three grid: temporal columns and context, focus, basis rows.',
};
for (const [spread, summary] of Object.entries(tarotSpreads))
  add(`cards:tarot.spread.${spread}`, spread, summary);
for (const [spread, summary] of Object.entries(lenormandSpreads))
  add(`cards:lenormand.spread.${spread}`, spread, summary);
for (const deck of ['jiazi_oracle', 'runes']) {
  add(`cards:${deck}.spread.single`, 'Single', 'One symbolic focus.');
  add(`cards:${deck}.spread.three`, 'Three', 'Ordered past, present and future roles.');
}
const majors = [
  'Fool',
  'Magician',
  'High Priestess',
  'Empress',
  'Emperor',
  'Hierophant',
  'Lovers',
  'Chariot',
  'Strength',
  'Hermit',
  'Wheel',
  'Justice',
  'Hanged Man',
  'Death',
  'Temperance',
  'Devil',
  'Tower',
  'Star',
  'Moon',
  'Sun',
  'Judgement',
  'World',
];
for (let id = 1; id <= 78; id++) {
  const minor = id - 23;
  const title =
    majors[id - 1] ??
    `${['Wands', 'Cups', 'Swords', 'Pentacles'][Math.floor(minor / 14)]} ${(minor % 14) + 1}`;
  add(
    `cards:tarot.card.${id}`,
    title,
    `Deck ID ${id}. Orientation is retained separately; card imagery does not establish observed events.`,
  );
}
const lenormand = [
  'Rider',
  'Clover',
  'Ship',
  'House',
  'Tree',
  'Clouds',
  'Snake',
  'Coffin',
  'Bouquet',
  'Scythe',
  'Whip',
  'Birds',
  'Child',
  'Fox',
  'Bear',
  'Stars',
  'Stork',
  'Dog',
  'Tower',
  'Garden',
  'Mountain',
  'Crossroads',
  'Mice',
  'Heart',
  'Ring',
  'Book',
  'Letter',
  'Man',
  'Woman',
  'Lily',
  'Sun',
  'Moon',
  'Key',
  'Fish',
  'Anchor',
  'Cross',
];
lenormand.forEach((title, i) =>
  add(
    `cards:lenormand.card.${i + 1}`,
    title,
    'Upright-only symbol. Interpret with the named spread role and explicit pair links.',
  ),
);
const stems = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
const branches = [
  'Zi',
  'Chou',
  'Yin',
  'Mao',
  'Chen',
  'Si',
  'Wu',
  'Wei',
  'Shen',
  'You',
  'Xu',
  'Hai',
];
for (let i = 0; i < 60; i++)
  add(
    `cards:jiazi_oracle.card.${i + 1}`,
    `${stems[i % 10]} ${branches[i % 12]}`,
    'Original oracle indexing of the sexagenary cycle; upright only, with no inherited fortune text.',
  );
const runes = [
  'Fehu',
  'Uruz',
  'Thurisaz',
  'Ansuz',
  'Raidho',
  'Kenaz',
  'Gebo',
  'Wunjo',
  'Hagalaz',
  'Nauthiz',
  'Isa',
  'Jera',
  'Eihwaz',
  'Perthro',
  'Algiz',
  'Sowilo',
  'Tiwaz',
  'Berkano',
  'Ehwaz',
  'Mannaz',
  'Laguz',
  'Ingwaz',
  'Dagaz',
  'Othala',
];
runes.forEach((title, i) =>
  add(
    `cards:runes.card.${i + 1}`,
    title,
    'Elder Futhark order, 24 symbols, no blank rune. Modern reversal profile v1 treats IDs 7,9,11,12,13,16,22,23 as nonreversible.',
  ),
);
add(
  'cards:extended.sampling',
  'Sampling v1',
  'Remove floor(sample * remainingCount) from the ordered remaining deck. Tarot and runes consume a following direction sample even if reversal is disabled. Values must be finite in [0,1).',
);
add(
  'cards:extended.topology',
  'Symbolic topology',
  'Roles, ordered pairs and edges describe the spread specification. They are neither causal evidence nor independent predictions.',
);
add(
  'xiaoliuren:counting',
  'Inclusive counting',
  'Start at Great Peace. Month minus one, then day minus one, then hour ordinal minus one, each modulo six or nine. Nine-palace order is an authorized project extension. Leap month repeats its nominal number unless explicitly advanced.',
  'Public-domain palm-counting tradition; project nine-palace extension v1',
);
[
  'Great Peace',
  'Lingering',
  'Swift Joy',
  'Red Mouth',
  'Small Fortune',
  'Emptiness',
  'Illness Symbol',
  'Peach Blossom',
  'Heavenly Virtue',
].forEach((title, i) =>
  add(
    `xiaoliuren:palace.${i + 1}`,
    title,
    'Symbolic palace in the declared counting order; the last three belong only to the project nine-palace profile.',
  ),
);
add(
  'jinkoujue:four_positions',
  'Four positions',
  'Five Rat stem at earth division; noble spirit from day stem and declared day/night rule; month general placed on hour, counted to earth division. No Great Six Ren lessons or transmissions are used.',
  'Liuren Shenke Jinkoujue, upper volume: noble spirit and Five Rat sections',
);
for (const role of ['renyuan', 'guishen', 'jiangshen', 'difen'])
  add(
    `jinkoujue:position.${role}`,
    role,
    'Retain stem or branch element and polarity, seasonal month-branch strength and the day-xun void pair. Human stem has no earthly branch, so its branch void state is null.',
  );
add(
  'jinkoujue:useful',
  'Useful position',
  'One minority polarity selects that position. Two of each or all yin selects general; all yang selects noble spirit.',
  'Liuren Shenke Jinkoujue, upper volume: polarity and use',
);
const motions = {
  wife: 'Human controls earth.',
  official: 'Noble spirit controls human.',
  thief: 'Noble spirit controls general.',
  wealth: 'General controls noble spirit.',
  ghost: 'Earth controls human.',
};
for (const [key, summary] of Object.entries(motions))
  add(
    `jinkoujue:motion.${key}`,
    key,
    summary,
    'Liuren Shenke Jinkoujue, upper volume: five motions',
  );
add(
  'jinkoujue:pattern.fuyin',
  'Repeated position',
  'General and earth occupy the same branch; structural pattern only.',
);
add(
  'jinkoujue:pattern.fanyin',
  'Opposed position',
  'General and earth branches differ by six; structural pattern only.',
);
add(
  'jinkoujue:pattern.four_same_element',
  'Four same elements',
  'All four position elements agree; no event outcome is inferred.',
);
add(
  'huangji:cycles',
  'Yuan Hui Yun Shi',
  '129600, 10800, 360 and 30-year intervals from astronomical year -67016. Sixty-circle annual profile anchors Fu at 2012. Six successive line changes produce Yun, sixty-year and ten-year hexagrams.',
  'Shao Yong cycle tradition; Huangji Jingshi Shu Jie, volume 1; explicit epoch and annual profile',
);
add(
  'huangji:date.homology',
  'Authorized date homology v1',
  'Date years begin at exact Lichun. Each Jie month maps to 30 equal bins. Month changes annual line floor(month/2); xun changes line 2*xun+monthParity; day changes line floor(dayWithinXun*6/10); hour changes line floor(hourBranch/2). Indices are zero based. This extension is not an ancient daily table.',
);
for (let mask = 0; mask < 64; mask++)
  add(
    `huangji:hexagram.${mask}`,
    `Hexagram mask ${mask}`,
    'Six bits, bottom line first; one means yang. The rule output retains upper and lower trigrams and the selected cycle level.',
  );
add(
  'wuyun:annual',
  'Annual movements and Qi',
  'The year begins at Dahan. Stem selects central movement; branch selects heaven Qi, and opposite Qi governs earth. Outputs are historical symbolic classifications, not measured climate or clinical evidence.',
  'Huangdi Neijing Suwen, chapters 67, 68 and 71; modern astronomical interval convention',
);
add(
  'wuyun:central',
  'Central movement',
  'Jia/Ji earth, Yi/Geng metal, Bing/Xin water, Ding/Ren wood, Wu/Gui fire. Yang stems are excessive; yin stems deficient. Tones are Gong, Shang, Yu, Jue and Zhi.',
);
add(
  'wuyun:assimilation',
  'Assimilation flags',
  'Tianfu matches movement and heaven. Suihui matches the cardinal or earth branch element. Their conjunction is Taiyi Tianfu. Ground matching is Tong Tianfu for yang stems and Tong Suihui for yin stems.',
);
add(
  'wuyun:boundaries',
  'Modern interval convention',
  'Six Qi use exact Dahan, Chunfen, Xiaoman, Dashu, Qiufen and Xiaoxue boundaries. Five movements divide the actual Dahan year into equal fifths. This is a declared astronomical convention, not reproduction of fixed ancient day-and-ke durations.',
);
for (let step = 1; step <= 6; step++)
  add(
    `wuyun:qi.step.${step}`,
    `Qi step ${step}`,
    'Host order is wind, sovereign heat, minister fire, dampness, dryness, cold. Guest cycle places heaven at step three and earth at step six. UTC intervals include start and exclude end.',
  );
for (let step = 1; step <= 5; step++)
  add(
    `wuyun:movement.step.${step}`,
    `Movement step ${step}`,
    'Host begins wood; guest begins central movement, both generate forward. Guest excess and deficiency alternate. Equal fifths of the astronomical Dahan year, with half-open UTC intervals.',
  );
export const EXTENDED_DIVINATION_EN: Readonly<Record<string, RawCanonEntryEn>> = entries;

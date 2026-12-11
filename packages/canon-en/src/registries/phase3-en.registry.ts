import type { CanonEntryEn } from '../index.js';
const entries: Record<string, CanonEntryEn> = {};
function add(
  key: `${string}:${string}`,
  source: string,
  title: string,
  summary: string,
  status: 'structural_only' | 'source_verified' | 'pending_collation' = 'structural_only',
) {
  entries[key] = {
    clauseKey: key,
    sourceWorkEn: source,
    publicDomainVerified: true,
    termEn: title,
    summaryEn: summary,
    interpretationStatus: status,
  };
}
const SOURCES: Record<string, string> = {
  liuyao: 'Zengshan Buyi, chapters 4-27',
  qimen: 'Yanbo Diaosou Ge',
  meihua: 'Meihua Yishu, volume 2',
  cards: 'Original structural spread specification',
  almanac: 'Xieji Bianfang Shu; Tyme calendar adapter',
  fengshui: 'Shenshi Xuankong Xue; Bazhai Mingjing',
};
const topics: Record<string, readonly [string, string][]> = {
  liuyao: [
    [
      'chart',
      'Original and changed hexagrams, Najia stems and branches, palace, host and guest lines.',
    ],
    ['line', 'Line position, relative, spirit and external permission state.'],
    [
      'response_window',
      'Candidate calendar triggers are heuristic windows, not guaranteed event dates.',
    ],
    [
      'changed_line',
      'A transformed line retains its original position and cannot act across positions.',
    ],
    [
      'permission_stage',
      'External forces precede moving-line effects, followed by positional return effects.',
    ],
    [
      'tier1',
      'Month and day may affect original and transformed lines; they are immune to line effects.',
    ],
    ['tier2', 'Only moving or hidden-moving originals may generate or control other originals.'],
    ['tier3', 'A changed line may act only on the original moving line at its own position.'],
  ],
  qimen: [
    [
      'chart',
      'Term, yuan, bureau, xun instrument and rotating plates. Uncollated school alternatives fail explicitly.',
    ],
    ['palace', 'Earth and heaven instruments, stars, gates, spirits and diagnostic flags.'],
  ],
  meihua: [
    ['chart', 'Body is the nonmoving original trigram and remains fixed throughout the reading.'],
    [
      'stage',
      'Initial, nuclear and changed stages compare their use element to the fixed original body.',
    ],
    ['external_omen', 'External sounds, sights and contextual omens were not observed.'],
  ],
  cards: [
    [
      'chart',
      'Replayable seeded draw; major arcana and Lenormand elements remain unassigned in the suit-only profile.',
    ],
    ['card', 'Unique drawn card, position, spread role and recorded reversal.'],
    [
      'topology',
      'Spread edges represent positional associations, not independently verified predictions.',
    ],
  ],
  almanac: [
    [
      'election',
      'Signed heuristic scoring and hard exclusions retain the full participant graph snapshots and all candidate audit data.',
    ],
    [
      'participant_graph_snapshot',
      'The source graph hash and complete snapshot retain the provenance of the participant useful-element evidence.',
    ],
    [
      'chart',
      'Calendar indices and hour records are adapter facts; edition-level taboo collation is incomplete.',
    ],
    [
      'medical_priority',
      'Clinical judgment and the clinician-approved interval take priority. Never delay urgent care. These scores neither advise surgery nor guarantee outcomes.',
    ],
  ],
  fengshui: [
    [
      'chart',
      'Property period switches at the exact Lichun instant; observation-period timeliness is separate.',
    ],
    ['palace', 'Period, mountain, water, annual and monthly stars are retained separately.'],
    [
      'external_landform',
      'External terrain, roads, water, building form and measured environmental conditions were not observed.',
    ],
  ],
};
for (const [system, rows] of Object.entries(topics))
  for (const [topic, summary] of rows)
    add(`${system}:${topic}`, SOURCES[system] as string, topic, summary);
const images: readonly [string, string][] = [
  ['qian', 'Sky, father, head, metal and northwest.'],
  ['kun', 'Earth, mother, abdomen, fields and southwest.'],
  ['zhen', 'Thunder, eldest son, feet, movement and east.'],
  ['xun', 'Wind, eldest daughter, thighs, penetration and southeast.'],
  ['kan', 'Water, middle son, ears, danger and north.'],
  ['li', 'Fire, middle daughter, eyes, brightness and south.'],
  ['gen', 'Mountain, youngest son, hands, stillness and northeast.'],
  ['dui', 'Lake, youngest daughter, mouth, expression and west.'],
];
for (const [code, summary] of images)
  add(`meihua:image.${code}`, SOURCES.meihua as string, code, summary, 'source_verified');
const elements = [
  'wood',
  'wood',
  'fire',
  'fire',
  'earth',
  'earth',
  'metal',
  'metal',
  'water',
  'water',
];
for (let h = 0; h < 10; h++)
  for (let e = 0; e < 10; e++)
    add(
      `qimen:stem.${h}_${e}`,
      SOURCES.qimen as string,
      `Heaven ${h} over earth ${e}`,
      `Directed ${elements[h]} over ${elements[e]} lookup. This is a structural index, not a collated classical verdict. Jia requires its xun instrument; do not substitute a fixed Wu in every xun.`,
      'pending_collation',
    );
const stars = ['water', 'earth', 'wood', 'wood', 'earth', 'metal', 'metal', 'earth', 'fire'];
for (let m = 1; m <= 9; m++)
  for (let w = 1; w <= 9; w++)
    add(
      `fengshui:pair.${m}_${w}`,
      SOURCES.fengshui as string,
      `Mountain ${m}, water ${w}`,
      `Ordered ${stars[m - 1]} and ${stars[w - 1]} pair. Timeliness uses the observation period. Terrain is required for interpretation; the full classical double-star text is not yet collated.`,
      'pending_collation',
    );
for (const activity of ['marriage', 'opening', 'earthwork', 'moving', 'contract', 'travel'])
  add(
    `almanac:activity.${activity}`,
    SOURCES.almanac as string,
    activity,
    'Recommended and avoided activity indices are retained independently; participant taboos and signed score items remain visible.',
  );
export const PHASE3_EN: Readonly<Record<string, CanonEntryEn>> = entries;

import type { CanonEntryEn } from '../index.js';
import { LIUREN_GENERAL_IMAGES_EN } from './liuren-matrix.registry.js';
import { LIUREN_PATTERN_NOTES_EN } from './liuren-pattern-notes.registry.js';

const GENERALS = [
  ['nobleman', 'Nobleman', 'authority, elders and mediation'],
  ['snake', 'Snake', 'alarm, uncertainty and entanglement'],
  ['sparrow', 'Sparrow', 'documents, messages and disputes'],
  ['six_harmony', 'Six Harmony', 'union and cooperation'],
  ['hook', 'Hook', 'involvement, litigation and land'],
  ['dragon', 'Dragon', 'resources, celebration and advancement'],
  ['sky', 'Sky', 'absence and unfulfilled words'],
  ['tiger', 'Tiger', 'urgency, damage and force'],
  ['constant', 'Constant', 'clothing, food and ceremony'],
  ['warrior', 'Warrior', 'privacy, loss and concealment'],
  ['moon', 'Moon', 'concealment and detail'],
  ['empress', 'Empress', 'domestic matters and nourishment'],
] as const;
const BRANCHES = [
  ['zi', 'flow and concealment'],
  ['chou', 'land and storage'],
  ['yin', 'roads and emergence'],
  ['mao', 'doors and vehicles'],
  ['chen', 'change and barriers'],
  ['si', 'fire and messages'],
  ['wu', 'light and action'],
  ['wei', 'fields and accumulation'],
  ['shen', 'transmission and roads'],
  ['you', 'metal and doors'],
  ['xu', 'seals and storage'],
  ['hai', 'water and concealment'],
] as const;
const PATTERNS = [
  ['dichuan_sheng', 'Successive generation'],
  ['dichuan_ke', 'Successive control'],
  ['lianzhu', 'Linked pearls'],
  ['jinru', 'Advancing sequence'],
  ['tuiru', 'Retreating sequence'],
  ['jianchuan', 'Spaced transmissions'],
  ['zhuyin', 'Casting a seal'],
  ['zhuolun', 'Shaping a wheel'],
  ['quzhi', 'Wood triple combination'],
  ['yanshang', 'Fire triple combination'],
  ['congge', 'Metal triple combination'],
  ['runxia', 'Water triple combination'],
  ['jiase', 'Earth transmissions'],
  ['xuantai', 'Embryonic transmissions'],
  ['sanjiao', 'Three intersections'],
  ['youzi', 'Wanderer'],
  ['sanguang', 'Three lights'],
  ['longde', 'Dragon virtue'],
  ['lide', 'Encouraging virtue'],
  ['wuyi', 'Without support'],
  ['due', 'Crossing adversity'],
  ['wulu', 'Without salary'],
  ['juesi', 'Broken succession'],
  ['bikou', 'Closed mouth'],
  ['luowang', 'Enclosing net'],
  ['tianwang', 'Celestial net'],
  ['huanhuan', 'Returning circuit'],
  ['xuangai', 'Carriage and canopy'],
  ['sangui', 'Three wonders'],
  ['liuyi', 'Six standards'],
  ['gui_mu', 'Ghost and tomb'],
  ['jinru_kong', 'Advance into void'],
  ['ta_jiao_kong', 'Void stepping stone'],
  ['liuyang', 'Six yang'],
  ['liuyin', 'Six yin'],
  ['quangui', 'Noblemen everywhere'],
  ['zhanguan', 'Breaking the barrier'],
] as const;
const METHODS = [
  'zeike',
  'biyong',
  'shehai',
  'yaoke',
  'maoxing',
  'bieze',
  'bazhuan',
  'fuyin',
  'fanyin',
];
function entry(
  clauseKey: `liuren:${string}`,
  termEn: string,
  summaryEn: string,
): readonly [string, CanonEntryEn] {
  return [
    clauseKey,
    {
      clauseKey,
      sourceWorkEn: 'Liuren Daquan, foundation and pattern chapters',
      publicDomainVerified: true,
      interpretationStatus: 'structural_only',
      termEn,
      summaryEn,
    },
  ];
}
export const LIUREN_SYMBOLS_EN: Readonly<Record<string, CanonEntryEn>> = Object.fromEntries([
  ...GENERALS.flatMap(([g, name, meaning]) =>
    BRANCHES.map(([b, image], index) =>
      entry(
        `liuren:general.${g}.${b}`,
        `${name} on ${b}`,
        `Traditional image: ${LIUREN_GENERAL_IMAGES_EN[g]?.[index]}. Basic symbolism: ${meaning}; branch imagery: ${image}. Specific outcomes require the full chart and question.`,
      ),
    ),
  ),
  ...PATTERNS.map(([code, name]) =>
    entry(
      `liuren:pattern.${code}`,
      name,
      `${LIUREN_PATTERN_NOTES_EN[code]} See the corresponding rule evidence. Interpretations are not verified outcomes.`,
    ),
  ),
  ...METHODS.map((code) =>
    entry(
      `liuren:method.${code}`,
      code,
      'One of the nine transmission methods; the LR1 ledger records its selection.',
    ),
  ),
  entry(
    'liuren:host_guest.network',
    'Host and guest network',
    'Day stem, day branch, three transmissions and participant life form a directed element network.',
  ),
  entry(
    'liuren:timing.candidates',
    'Candidate timing windows',
    'Calendar day candidates from void filling, clashes, horses and participant combinations. Confidence is heuristic.',
  ),
  entry(
    'liuren:boundary.interpretive',
    'Interpretive boundary',
    'Structural conditions and calendar facts can be checked. Interpretations and context dependent clauses require further evidence.',
  ),
  entry(
    'liuren:boundary.missing_participant',
    'Missing participant life data',
    'Natal year, gender and nominal age are required to include participant life positions.',
  ),
]);

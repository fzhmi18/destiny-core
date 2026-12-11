import type { CanonEntryEn } from '../index.js';

const TOPICS: readonly (readonly [string, string, string, string])[] = [
  [
    'ziwei:ziwei_topology',
    'Ziwei Doushu Quanshu',
    'Palace topology',
    'Twelve palaces retain life and body locations, rulers, trines, oppositions and neighboring support.',
  ],
  [
    'ziwei:ziwei_palace',
    'Ziwei Doushu Quanshu',
    'Natal palace',
    'A natal palace identifies its stem, branch, life domain and origin-palace status.',
  ],
  [
    'ziwei:ziwei_star',
    'Ziwei Doushu Quanshu',
    'Native or borrowed star',
    'A borrowed star retains its source palace and an explicit attenuation factor; it never changes native placement.',
  ],
  [
    'ziwei:ziwei_rule_profile',
    'Ziwei Doushu Quanshu',
    'Explicit transformation table',
    'The configured edition determines all ten stem transformation rows independently of the placement algorithm.',
  ],
  [
    'ziwei:ziwei_pattern_audit',
    'Ziwei Doushu Quanshu',
    'Pattern prerequisites and breakers',
    'A pattern candidate requires a matching topology; adverse accompanying stars are retained as separate breakers.',
  ],
  [
    'ziwei:sihua_fly',
    'Ziwei Doushu Quanshu',
    'Directed palace transformation',
    'A palace stem transforms a specific native star in a target palace; the source and target are both retained.',
  ],
  [
    'ziwei:opposite',
    'Ziwei Doushu Quanshu',
    'Opposite palace',
    'The palace six positions away forms the opposite end of a diagnostic axis.',
  ],
  [
    'ziwei:trine',
    'Ziwei Doushu Quanshu',
    'Trinal palace',
    'Palaces four and eight positions away form the threefold topology.',
  ],
  [
    'astrology:astrology_chart',
    'Christian Astrology (1647)',
    'Chart frame',
    'The chart records the zodiac, effective house system, sect, angles, fortune and computation warnings.',
  ],
  [
    'astrology:astrology_body',
    'Christian Astrology (1647)',
    'Body placement',
    'Longitude, sign, house, daily motion and proximity to the Sun are distinct facts.',
  ],
  [
    'astrology:astrology_house',
    'Christian Astrology (1647)',
    'House cusp and ruler',
    'A house retains its cusp, sign ruler and the house occupied by that ruler.',
  ],
  [
    'astrology:astrology_dispositors',
    'Christian Astrology (1647)',
    'Dispositor chain',
    'Following sign rulers can terminate in a self-ruled planet or enter a multi-planet cycle.',
  ],
  [
    'astrology:astrology_patterns',
    'Project-authored geometric terminology',
    'Aspect topology',
    'Multi-body geometric patterns retain their members and angular errors.',
  ],
  [
    'astrology:astrology_scores',
    'Christian Astrology (1647), p104',
    'Essential dignity ledger',
    'Domicile, exaltation, triplicity, term and face score 5, 4, 3, 2 and 1; detriment and fall score -5 and -4.',
  ],
  [
    'astrology:aspect',
    'Christian Astrology (1647)',
    'Planetary aspect',
    'An aspect records both bodies, the exact angular deviation and whether the aspect is applying or separating.',
  ],
  [
    'astrology:dispositor',
    'Christian Astrology (1647)',
    'Sign dispositor',
    'A directed edge identifies the planet ruling the occupied sign.',
  ],
  [
    'astrology:receives_domicile',
    'Christian Astrology (1647)',
    'Domicile reception',
    'The ruler receives the planet located in its domicile.',
  ],
  [
    'astrology:mutual_reception',
    'Christian Astrology (1647)',
    'Mutual reception',
    "Two planets occupy one another's domiciles; the two directions remain separately inspectable.",
  ],
  [
    'synthesis:domain_evidence',
    'Project-authored evidence protocol',
    'Life-domain evidence',
    'A domain signal retains its original system, source nodes and real temporal bounds.',
  ],
  [
    'synthesis:corroborates',
    'Project-authored evidence protocol',
    'Corroborating evidence',
    'Matching facets and directions from different systems support one another only in a shared real time interval.',
  ],
  [
    'synthesis:complements',
    'Project-authored evidence protocol',
    'Complementary evidence',
    'Different facets provide complementary information without merging their individual statements.',
  ],
  [
    'synthesis:conflicts_with',
    'Project-authored evidence protocol',
    'Conflicting evidence',
    'Opposing signals for the same facet remain explicit; a numerical average cannot erase the conflict.',
  ],
  [
    'verifier:unsupported_statement',
    'Project-authored evidence protocol',
    'Unparsed statement',
    'The statement lies outside the supported fact grammar and cannot be verified.',
  ],
  [
    'verifier:graph_mismatch',
    'Project-authored evidence protocol',
    'Graph fact mismatch',
    'No matching graph fact satisfies this assertion.',
  ],
  [
    'verifier:confidence_inflation',
    'Project-authored evidence protocol',
    'Overstated confidence',
    'The claimed confidence exceeds the confidence of its supporting graph evidence.',
  ],
];
export const PHASE2_EN: Readonly<Record<string, CanonEntryEn>> = Object.fromEntries(
  TOPICS.map(([clauseKey, sourceWorkEn, termEn, summaryEn]) => [
    clauseKey,
    {
      clauseKey: clauseKey as CanonEntryEn['clauseKey'],
      sourceWorkEn,
      termEn,
      summaryEn,
      publicDomainVerified: true,
    },
  ]),
);
export const ZIWEI_CLASSICAL_EN: Readonly<Record<string, CanonEntryEn>> = {
  'ziwei:canon.lu_ma': {
    clauseKey: 'ziwei:canon.lu_ma',
    sourceWorkEn: 'Ziwei Doushu Quanshu, volume 1, Taiwei Fu',
    termEn: 'Resource and horse interaction',
    summaryEn:
      'Check the native resource and horse positions and their geometry before considering adverse modifiers.',
    publicDomainVerified: true,
  },
  'ziwei:canon.fu_bi': {
    clauseKey: 'ziwei:canon.fu_bi',
    sourceWorkEn: 'Ziwei Doushu Quanshu, volume 1, Taiwei Fu',
    termEn: 'Assistant stars flank the emperor',
    summaryEn:
      'The emperor star occupies the native life palace while the two assistant stars flank it in the adjacent palaces; breakers remain separate.',
    publicDomainVerified: true,
  },
  'ziwei:canon.miao_wang': {
    clauseKey: 'ziwei:canon.miao_wang',
    sourceWorkEn: 'Ziwei Doushu Quanshu, volume 1, Taiwei Fu',
    termEn: 'Brightness with relational context',
    summaryEn:
      'Brightness is evaluated together with relationships and transformations rather than treated as a complete judgment.',
    publicDomainVerified: true,
  },
};
const ASPECT_NAMES = [
  'conjunction',
  'sextile',
  'square',
  'trine',
  'opposition',
  'semisextile',
  'semisquare',
  'quintile',
  'sesquisquare',
  'biquintile',
  'quincunx',
];
const HOUSE_NAMES = [
  'Self',
  'Resources',
  'Learning',
  'Home',
  'Creativity',
  'Service',
  'Partnership',
  'Shared resources',
  'Journeys',
  'Career',
  'Allies',
  'Retreat',
];
export const ASTROLOGY_GEOMETRY_LABELS_EN: Readonly<Record<string, CanonEntryEn>> =
  Object.fromEntries([
    ...HOUSE_NAMES.map((name, i) => [
      `astrology:house.${i + 1}`,
      {
        clauseKey: `astrology:house.${i + 1}` as const,
        sourceWorkEn: 'Christian Astrology (1647); project-authored labels',
        termEn: `House ${i + 1}: ${name}`,
        summaryEn: `Cusp and ruler facts for house ${i + 1}.`,
        publicDomainVerified: true,
      },
    ]),
    ...ASPECT_NAMES.map((name) => [
      `astrology:aspect.${name}`,
      {
        clauseKey: `astrology:aspect.${name}` as const,
        sourceWorkEn: 'Project-authored geometric vocabulary',
        termEn: name,
        summaryEn: `Angular relation ${name}, with measured orb and relative motion.`,
        publicDomainVerified: true,
      },
    ]),
  ]);
const BODIES = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
  'chiron',
  'north_node',
  'south_node',
  'lilith',
];
export const ASTROLOGY_LABELS_EN: Readonly<Record<string, CanonEntryEn>> = Object.fromEntries(
  BODIES.flatMap((name) => [
    [
      `astrology:body.${name}`,
      {
        clauseKey: `astrology:body.${name}` as const,
        sourceWorkEn: 'Public-domain astronomical terminology; project-authored labels',
        termEn: name,
        summaryEn: `Computed chart position of ${name}.`,
        publicDomainVerified: true,
      },
    ],
  ]),
);

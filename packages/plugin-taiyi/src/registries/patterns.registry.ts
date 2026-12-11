export type TaiyiRole =
  'taiyi' | 'wenchang' | 'shiji' | 'hostGeneral' | 'hostDeputy' | 'guestGeneral' | 'guestDeputy';
export type GeometryPredicate =
  | { readonly kind: 'bracket'; readonly roles: readonly [TaiyiRole, TaiyiRole, TaiyiRole] }
  | { readonly kind: 'same' | 'opposite'; readonly roles: readonly [TaiyiRole, TaiyiRole] }
  | {
      readonly kind: 'offset';
      readonly roles: readonly [TaiyiRole, TaiyiRole];
      readonly distance: number;
    }
  | { readonly kind: 'all'; readonly terms: readonly GeometryPredicate[] }
  | { readonly kind: 'any'; readonly terms: readonly GeometryPredicate[] };
export interface TaiyiPatternRule {
  readonly ruleId: string;
  readonly family: string;
  readonly sourceSection: string;
  readonly status: 'classical_geometry' | 'structural_candidate';
  readonly predicate: GeometryPredicate;
  readonly school?: 'jinjing_v3' | 'rendao_698';
  readonly interpretationNote?: string;
}
const rules: TaiyiPatternRule[] = [
  {
    ruleId: 'yan_guest_taiyi',
    family: 'yan',
    sourceSection: 'jinjing.3.yan',
    status: 'classical_geometry',
    predicate: { kind: 'same', roles: ['shiji', 'taiyi'] },
  },
  {
    ruleId: 'yan_guest_host',
    family: 'yan',
    sourceSection: 'requested.host_eye_masking',
    status: 'structural_candidate',
    predicate: { kind: 'same', roles: ['shiji', 'wenchang'] },
  },
  {
    ruleId: 'guan_generals',
    family: 'guan',
    sourceSection: 'jinjing.3.guan',
    status: 'classical_geometry',
    predicate: { kind: 'same', roles: ['hostGeneral', 'guestGeneral'] },
  },
  {
    ruleId: 'guan_deputies',
    family: 'guan',
    sourceSection: 'jinjing.3.guan',
    status: 'classical_geometry',
    predicate: { kind: 'same', roles: ['hostDeputy', 'guestDeputy'] },
  },
  {
    ruleId: 'guan_host',
    family: 'guan',
    sourceSection: 'jinjing.3.guan',
    status: 'classical_geometry',
    predicate: { kind: 'same', roles: ['hostGeneral', 'hostDeputy'] },
  },
  {
    ruleId: 'guan_guest',
    family: 'guan',
    sourceSection: 'jinjing.3.guan',
    status: 'classical_geometry',
    predicate: { kind: 'same', roles: ['guestGeneral', 'guestDeputy'] },
  },
  {
    ruleId: 'dui',
    family: 'dui',
    sourceSection: 'jinjing.3.dui',
    status: 'classical_geometry',
    predicate: { kind: 'opposite', roles: ['wenchang', 'taiyi'] },
  },
  {
    ruleId: 'qiu_all',
    family: 'qiu',
    sourceSection: 'jinjing.3.qiu',
    status: 'classical_geometry',
    predicate: {
      kind: 'all',
      terms: (
        ['wenchang', 'hostGeneral', 'hostDeputy', 'guestGeneral', 'guestDeputy'] as const
      ).map((r) => ({ kind: 'same', roles: [r, 'taiyi'] })),
    },
  },
  {
    ruleId: 'siguogu',
    family: 'siguogu',
    sourceSection: 'jinjing.3.siguogu',
    status: 'classical_geometry',
    predicate: {
      kind: 'all',
      terms: [
        { kind: 'same', roles: ['wenchang', 'taiyi'] },
        {
          kind: 'any',
          terms: [
            { kind: 'same', roles: ['hostGeneral', 'hostDeputy'] },
            { kind: 'same', roles: ['guestGeneral', 'guestDeputy'] },
            { kind: 'same', roles: ['shiji', 'taiyi'] },
          ],
        },
      ],
    },
  },
];
for (const role of ['shiji', 'guestGeneral', 'guestDeputy'] as const)
  rules.push({
    ruleId: `ge_${role}`,
    family: 'ge',
    sourceSection: 'jinjing.3.ge',
    status: 'classical_geometry',
    predicate: { kind: 'opposite', roles: [role, 'taiyi'] },
  });
for (const [name, distance] of [
  ['outer_chen', 1],
  ['inner_chen', -1],
  ['outer_palace', 2],
  ['inner_palace', -2],
] as const) {
  rules.push({
    ruleId: `ji_${name}`,
    family: 'ji',
    sourceSection: 'jinjing.3.ji',
    status: 'classical_geometry',
    predicate: { kind: 'offset', roles: ['shiji', 'taiyi'], distance },
  });
  rules.push({
    ruleId: `po_wenchang_${name}`,
    family: 'po',
    sourceSection: 'jinjing.3.po',
    status: 'classical_geometry',
    predicate: { kind: 'offset', roles: ['wenchang', 'taiyi'], distance },
  });
}
for (const role of ['hostGeneral', 'hostDeputy', 'guestGeneral', 'guestDeputy'] as const)
  for (const [name, distance] of [
    ['outer_palace', 2],
    ['inner_palace', -2],
  ] as const)
    rules.push({
      ruleId: `po_${role}_${name}`,
      family: 'po',
      sourceSection: 'jinjing.3.po',
      status: 'classical_geometry',
      predicate: { kind: 'offset', roles: [role, 'taiyi'], distance },
    });
rules.push(
  {
    ruleId: 'siguodu_jinjing',
    family: 'siguodu',
    school: 'jinjing_v3',
    sourceSection: 'jinjing.3.siguodu',
    status: 'classical_geometry',
    predicate: {
      kind: 'all',
      terms: [
        { kind: 'same', roles: ['guestDeputy', 'wenchang'] },
        { kind: 'same', roles: ['hostGeneral', 'guestGeneral'] },
      ],
    },
    interpretationNote: 'Two conjunctive printed pairs; the second pair also supplies Guan.',
  },
  {
    ruleId: 'siguodu_rendao',
    family: 'siguodu',
    school: 'rendao_698',
    sourceSection: 'jicheng.698.ten_patterns.siguodu',
    status: 'classical_geometry',
    predicate: {
      kind: 'any',
      terms: [
        { kind: 'same', roles: ['guestDeputy', 'wenchang'] },
        { kind: 'same', roles: ['guestDeputy', 'hostGeneral'] },
        { kind: 'same', roles: ['hostDeputy', 'shiji'] },
        { kind: 'same', roles: ['hostDeputy', 'guestGeneral'] },
      ],
    },
    interpretationNote:
      'Four coincidence clauses; the separate five-count closure is recorded with count facts.',
  },
);
const hostRoles = ['wenchang', 'hostGeneral', 'hostDeputy'] as const;
const guestRoles = ['shiji', 'guestGeneral', 'guestDeputy'] as const;
for (const [side, anchors, targets] of [
  ['host', hostRoles, guestRoles],
  ['guest', guestRoles, hostRoles],
] as const) {
  for (const target of targets)
    for (const anchor of anchors)
      rules.push({
        ruleId: `tixie_${side}_${anchor}_${target}`,
        family: 'tixie',
        sourceSection: 'jinjing.3.tixie_and_jicheng.698.ten_patterns',
        status: 'structural_candidate',
        predicate: { kind: 'bracket', roles: ['taiyi', target, anchor] },
        interpretationNote:
          'Explicit adjacent-flank convention: numbered target +/- one palace, interstitial target +/- one ring station.',
      });
}
for (const [eye, generals] of [
  ['shiji', ['hostGeneral', 'hostDeputy']],
  ['wenchang', ['guestGeneral', 'guestDeputy']],
] as const)
  for (const general of generals)
    rules.push({
      ruleId: `guan_${eye}_${general}`,
      family: 'guan',
      sourceSection: 'jicheng.698.ten_patterns.guan',
      status: 'classical_geometry',
      school: 'rendao_698',
      predicate: { kind: 'same', roles: [eye, general] },
    });
for (const pair of [
  ['hostGeneral', 'guestDeputy'],
  ['hostDeputy', 'guestGeneral'],
] as const)
  rules.push({
    ruleId: `guan_${pair[0]}_${pair[1]}`,
    family: 'guan',
    sourceSection: 'jinjing.3.guan',
    status: 'classical_geometry',
    predicate: { kind: 'same', roles: pair },
  });
export const TAIYI_PATTERN_REGISTRY: readonly TaiyiPatternRule[] = rules;

import { DestinyValidationError } from '../../types/errors.js';
import type { DagStepDefinition, GraphEdge, GraphNode } from '../../graph/index.js';
import type { CanonicalTimeContext } from '../../kernel/index.js';
import type { ThemeDomain } from '../../types/index.js';
import { adaptIztro, type IztroChart } from './adapter.js';
import { DEFAULT_ZIWEI_PROFILE, type ZiweiRuleProfile, type ZiweiStem } from './profile.js';
import { auditZiweiPatterns } from './patterns.js';
import { detectZiweiTransformationSignals } from './signals.js';

export const ZIWEI_PALACE_DOMAINS: Readonly<Record<string, ThemeDomain>> = {
  命宫: 'vitality_self',
  兄弟: 'social_alliance',
  夫妻: 'relationship_union',
  子女: 'intellect_creativity',
  财帛: 'wealth_resource',
  疾厄: 'risk_challenge',
  迁移: 'mobility_change',
  仆役: 'social_alliance',
  交友: 'social_alliance',
  官禄: 'career_authority',
  田宅: 'wealth_resource',
  福德: 'vitality_self',
  父母: 'social_alliance',
};
export const palaceId = (index: number) => `ziwei:palace:${index}`;
export const starId = (name: string) => `ziwei:star:${name}`;
const mod12 = (n: number) => ((n % 12) + 12) % 12;
export function ziweiNode(
  nodeId: string,
  kind: string,
  payload: Record<string, unknown>,
  dependsOn: readonly string[] = [],
): GraphNode {
  return {
    nodeId,
    systemId: 'ziwei',
    kind,
    payload,
    dependsOn,
    confidence: 'derived',
    themeTags: [],
    ruleRefs: [
      { ruleId: kind, canonSourceId: 'ziwei-quanshu', sectionCode: kind, schoolTag: 'configured' },
    ],
    clauseKeys: [`ziwei:${kind}`],
  };
}
export function ziweiEdge(
  id: string,
  relationType: string,
  source: string,
  target: string,
  metadata: GraphEdge['metadata'] = {},
): GraphEdge {
  return {
    edgeId: `ziwei:${id}`,
    systemId: 'ziwei',
    relationType,
    sourceNodeId: source,
    targetNodeId: target,
    participantNodeIds: [source, target],
    state: 'ACTIVE',
    confidence: 'derived',
    weight: 1,
    metadata,
    ruleRefs: [],
    clauseKeys: [`ziwei:${relationType.toLowerCase()}`],
  };
}

function topology(chart: IztroChart): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = chart.palaces.map((p) => ({
    ...ziweiNode(
      palaceId(p.index),
      'ziwei_palace',
      {
        index: p.index,
        name: p.name,
        stem: p.heavenlyStem,
        branch: p.earthlyBranch,
        bodyPalace: p.isBodyPalace,
        originPalace: p.isOriginalPalace,
        decadal: p.decadal,
        opposite: mod12(p.index + 6),
        trine: [mod12(p.index + 4), mod12(p.index + 8)],
        neighbors: [mod12(p.index - 1), mod12(p.index + 1)],
        hiddenPartner:
          chart.palaces.find((q) => hiddenPair(String(p.earthlyBranch), String(q.earthlyBranch)))
            ?.index ?? null,
      },
      ['kernel:time:canonical'],
    ),
    themeTags: [ZIWEI_PALACE_DOMAINS[p.name] ?? 'vitality_self'] as ThemeDomain[],
  }));
  nodes.push(
    ziweiNode(
      'ziwei:z1:topology',
      'ziwei_topology',
      {
        fiveElementsClass: chart.fiveElementsClass,
        soulRuler: chart.soul,
        bodyRuler: chart.body,
        gender: chart.gender,
        placementAudit: chart.placementAudit,
        soulBranch: chart.earthlyBranchOfSoulPalace,
        bodyBranch: chart.earthlyBranchOfBodyPalace,
      },
      ['kernel:time:canonical'],
    ),
  );
  const edges = chart.palaces.flatMap((p) =>
    [4, 6, 8].map((offset) =>
      ziweiEdge(
        `topology:${p.index}:${offset}`,
        offset === 6 ? 'OPPOSITE' : 'TRINE',
        palaceId(p.index),
        palaceId(mod12(p.index + offset)),
      ),
    ),
  );
  return { nodes, edges };
}
function hiddenPair(a: string, b: string): boolean {
  return [
    ['子', '丑'],
    ['寅', '亥'],
    ['卯', '戌'],
    ['辰', '酉'],
    ['巳', '申'],
    ['午', '未'],
  ].some((pair) => pair.includes(a) && pair.includes(b) && a !== b);
}

function stars(chart: IztroChart, profile: ZiweiRuleProfile): GraphNode[] {
  const all = chart.palaces.flatMap((p) => {
    const native = [
      ...p.majorStars.map((s) => ({ s, category: 'major' })),
      ...p.minorStars.map((s) => ({ s, category: 'minor' })),
      ...p.adjectiveStars.map((s) => ({ s, category: 'adjective' })),
    ].map(({ s, category }) =>
      ziweiNode(
        starId(s.name),
        'ziwei_star',
        {
          name: s.name,
          palaceIndex: p.index,
          category,
          type: s.type,
          brightness: s.brightness ?? null,
          brightnessRank: brightnessRank(s.brightness),
          natalTransformation: s.mutagen ?? null,
          borrowed: false,
          factor: 1,
        },
        [palaceId(p.index)],
      ),
    );
    if (p.majorStars.length > 0) return native;
    const opposite = chart.palaces[mod12(p.index + 6)];
    const borrowed = (opposite?.majorStars ?? []).map((s) =>
      ziweiNode(
        `ziwei:borrowed:${p.index}:${s.name}`,
        'ziwei_star',
        {
          name: s.name,
          palaceIndex: p.index,
          sourcePalaceIndex: opposite?.index,
          category: 'major',
          brightness: s.brightness ?? null,
          brightnessRank: brightnessRank(s.brightness),
          borrowed: true,
          factor: profile.borrowedStarFactor,
        },
        [palaceId(p.index), palaceId(mod12(p.index + 6))],
      ),
    );
    return [...native, ...borrowed];
  });
  return [
    ...all.filter((n) => !n.payload.borrowed),
    ...all
      .filter((n) => n.payload.borrowed)
      .map((n) => ({ ...n, dependsOn: [...n.dependsOn, starId(String(n.payload.name))] })),
  ];
}
function brightnessRank(value: unknown): number | null {
  const rank = ['庙', '旺', '得', '利', '平', '不', '陷'].indexOf(String(value));
  return rank < 0 ? null : 7 - rank;
}

export function flyingTransformations(chart: IztroChart, profile: ZiweiRuleProfile): GraphEdge[] {
  const locations = new Map(
    chart.palaces.flatMap((p) =>
      [...p.majorStars, ...p.minorStars].map((s) => [String(s.name), p.index] as const),
    ),
  );
  return chart.palaces.flatMap((p) =>
    profile.sihuaTable[p.heavenlyStem as ZiweiStem].map((name, index) => {
      const destination = locations.get(name);
      if (destination === undefined)
        throw new DestinyValidationError(
          'ERR_INVALID_ARGUMENT',
          `Transformation star not found: ${name}`,
        );
      return ziweiEdge(
        `fly:${p.index}:${index}`,
        'SIHUA_FLY',
        palaceId(p.index),
        palaceId(destination),
        {
          transformation: ['lu', 'quan', 'ke', 'ji'][index] as string,
          star: name,
          centrifugalSelf: destination === p.index,
          centripetalSelf: destination === mod12(p.index + 6),
        },
      );
    }),
  );
}

export function buildZiweiSteps(
  time: CanonicalTimeContext,
  gender: 'male' | 'female',
  profile: ZiweiRuleProfile = DEFAULT_ZIWEI_PROFILE,
): DagStepDefinition[] {
  const chart = adaptIztro(time, gender, profile);
  const fly = flyingTransformations(chart, profile);
  const self = fly
    .filter((e) => e.metadata.centrifugalSelf || e.metadata.centripetalSelf)
    .map((e) => ({
      ...e,
      edgeId: `${e.edgeId}:self`,
      relationType: e.metadata.centrifugalSelf
        ? 'SELF_TRANSFORM_CENTRIFUGAL'
        : 'SELF_TRANSFORM_CENTRIPETAL',
    }));
  return [
    {
      stepId: 'ziwei:Z1',
      systemId: 'ziwei',
      phaseLabel: 'Z1 Palace topology',
      dependsOnSteps: ['01_kernel_pillars_and_relations'],
      execute: () => topology(chart),
    },
    {
      stepId: 'ziwei:Z2',
      systemId: 'ziwei',
      phaseLabel: 'Z2 Native and borrowed stars',
      dependsOnSteps: ['ziwei:Z1'],
      execute: () => ({ nodes: stars(chart, profile) }),
    },
    {
      stepId: 'ziwei:Z3',
      systemId: 'ziwei',
      phaseLabel: 'Z3 Flying transformations',
      dependsOnSteps: ['ziwei:Z2'],
      execute: () => ({
        nodes: [
          ziweiNode('ziwei:z3:profile', 'ziwei_rule_profile', { ...profile }, [
            'ziwei:z1:topology',
          ]),
          ziweiNode(
            'ziwei:z3:signals',
            'ziwei_transformation_signals',
            { ...detectZiweiTransformationSignals(chart, fly) },
            chart.palaces.map((p) => palaceId(p.index)),
          ),
        ],
        edges: [...fly, ...self],
      }),
    },
    {
      stepId: 'ziwei:Z4',
      systemId: 'ziwei',
      phaseLabel: 'Z4 Pattern audit',
      dependsOnSteps: ['ziwei:Z3'],
      execute: () => ({
        nodes: [
          ziweiNode('ziwei:z4:patterns', 'ziwei_pattern_audit', { ...auditZiweiPatterns(chart) }, [
            'ziwei:z3:profile',
            ...chart.palaces.flatMap((p) =>
              [...p.majorStars, ...p.minorStars].map((s) => starId(s.name)),
            ),
          ]),
        ],
      }),
    },
  ];
}

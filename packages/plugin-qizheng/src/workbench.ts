import { DestinyValidationError } from 'destiny-core/types';
import { required } from './checked.js';
import { EvidencePacker, verifyAiClaims, synthesizeEvidence } from 'destiny-core';
import type { LifeDomainEvidence } from 'destiny-core';
import { diffDestinyGraphs, executeDestinyDag } from 'destiny-core/graph';
import type { DestinyGraph } from 'destiny-core/graph';
import type { CanonicalTimeInput } from 'destiny-core/kernel';
import type { QizhengChart } from './chart.js';
import { qizhengPlugin } from './plugin.js';
import type { QizhengRuleProfile } from './profile.js';
import { classifyQizhengRelation } from './relationships.js';
import { STAR_ELEMENTS } from './registries/foundation.registry.js';

export function createQizhengWorkbench(graph: DestinyGraph) {
  if (!graph.nodes.some((n) => n.nodeId === 'qizheng:QZ4'))
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Graph contains no Qizheng workbench.',
    );
  return {
    foundation: required(graph.nodes.find((n) => n.nodeId === 'qizheng:QZ1')).payload,
    relations: required(graph.nodes.find((n) => n.nodeId === 'qizheng:QZ2')).payload,
    diagnosisLimits: required(graph.nodes.find((n) => n.nodeId === 'qizheng:QZ3')).payload,
    evidence: EvidencePacker.pack(graph, [
      'qizheng:QZ4',
      ...graph.edges.filter((e) => e.systemId === 'qizheng').map((e) => e.edgeId),
    ]),
    signature: graph.ragSignature,
    verify: (claims: Parameters<typeof verifyAiClaims>[1]) => verifyAiClaims(graph, claims),
  };
}
export function compareQizhengProfiles(params: {
  readonly time: CanonicalTimeInput;
  readonly gender: 'male' | 'female';
  readonly left: QizhengRuleProfile;
  readonly right: QizhengRuleProfile;
}) {
  const common = {
    time: params.time,
    plugins: [qizhengPlugin],
    systemInputs: { qizheng: { gender: params.gender } },
    seed: 'qizheng:profile-diff',
  };
  const leftGraph = executeDestinyDag({ ...common, systemOptions: { qizheng: params.left } });
  const rightGraph = executeDestinyDag({ ...common, systemOptions: { qizheng: params.right } });
  return { leftGraph, rightGraph, diff: diffDestinyGraphs(leftGraph, rightGraph) };
}
export function synthesizeQizhengEvidence(
  qizheng: readonly LifeDomainEvidence[],
  other: readonly LifeDomainEvidence[],
) {
  if (qizheng.some((e) => e.systemId !== 'qizheng'))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Qizheng evidence owner mismatch.');
  return synthesizeEvidence([...qizheng, ...other]);
}
export function qizhengNeutralEvidence(graph: DestinyGraph): LifeDomainEvidence[] {
  return graph.nodes
    .filter((n) => n.systemId === 'qizheng')
    .flatMap((n) =>
      n.themeTags.map((domain) => ({
        id: `${n.nodeId}:${domain}`,
        systemId: 'qizheng' as const,
        domain,
        polarity: 'neutral' as const,
        facet: 'four_factor_diagnostic_structure',
        nodeIds: [n.nodeId],
      })),
    );
}
export function compareQizhengCharts(left: QizhengChart, right: QizhengChart) {
  if (
    left.profile.zodiacAndMansionBasis !== right.profile.zodiacAndMansionBasis ||
    left.profile.siderealOffsetDeg !== right.profile.siderealOffsetDeg
  )
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Synastry requires the same explicit zodiac frame.',
    );
  return {
    leftLifeRuler: left.lifeRuler,
    rightLifeRuler: right.lifeRuler,
    leftDegreeRuler: left.degreeRuler,
    rightDegreeRuler: right.degreeRuler,
    rulerRelations: [
      {
        direction: 'left_to_right',
        ...classifyQizhengRelation(STAR_ELEMENTS[left.lifeRuler], STAR_ELEMENTS[right.lifeRuler]),
      },
      {
        direction: 'right_to_left',
        ...classifyQizhengRelation(STAR_ELEMENTS[right.lifeRuler], STAR_ELEMENTS[left.lifeRuler]),
      },
    ],
    degreeRulerRelations: degreeRulerRelations(left, right),
    interactionPolicy: 'explicit_orbs_from_left_profile',
    contacts: chartContacts(left, right),
  };
}
function degreeRulerRelations(left: QizhengChart, right: QizhengChart) {
  const anchors = [
    { role: 'left_palace', star: left.lifeRuler },
    { role: 'left_degree', star: left.degreeRuler },
  ];
  const others = [
    { role: 'right_palace', star: right.lifeRuler },
    { role: 'right_degree', star: right.degreeRuler },
  ];
  return anchors.flatMap((a) =>
    others.flatMap((b) => {
      if (!a.star || !b.star) return [];
      return [
        {
          source: a.role,
          target: b.role,
          ...classifyQizhengRelation(STAR_ELEMENTS[a.star], STAR_ELEMENTS[b.star]),
        },
        {
          source: b.role,
          target: a.role,
          ...classifyQizhengRelation(STAR_ELEMENTS[b.star], STAR_ELEMENTS[a.star]),
        },
      ];
    }),
  );
}
function chartContacts(left: QizhengChart, right: QizhengChart) {
  return left.stars.flatMap((a) =>
    right.stars.flatMap((b) => {
      if (a.longitudeDeg === null || b.longitudeDeg === null) return [];
      const delta = Math.abs(((a.longitudeDeg - b.longitudeDeg + 540) % 360) - 180);
      if (delta > left.profile.geometry.conjunctionOrbDeg) return [];
      return [
        {
          left: a.star,
          right: b.star,
          separationDeg: delta,
          kind: 'cross_chart_conjunction',
          leftMansion: a.mansion?.code ?? null,
          rightMansion: b.mansion?.code ?? null,
        },
      ];
    }),
  );
}

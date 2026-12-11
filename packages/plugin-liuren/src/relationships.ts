import { getWuxingInteraction, wuxingControls, wuxingGenerates } from 'destiny-core/primitives';
import type { QuestionDomain } from 'destiny-core/types';
import type { LiurenFoundation } from './casting.js';
import { branchElement, stemElement } from './math.js';
import { DOMAIN_ANCHORS } from './registries/domains.registry.js';

export function evaluateRelationships(f: LiurenFoundation, domain: QuestionDomain) {
  const c = f.chart;
  const roles = [
    { role: 'host', branch: c.stemPalace, element: stemElement(c.dayStem) },
    { role: 'guest', branch: c.dayBranch, element: branchElement(c.dayBranch) },
    ...c.transmission.branches.map((branch, i) => ({
      role: ['initial', 'middle', 'final'][i] as string,
      branch,
      element: branchElement(branch),
    })),
    ...(f.life
      ? [
          { role: 'natal', branch: f.life.natalUpper, element: branchElement(f.life.natalUpper) },
          {
            role: 'annual',
            branch: f.life.annualUpper,
            element: branchElement(f.life.annualUpper),
          },
        ]
      : []),
  ];
  const relations = roles.flatMap((source) =>
    roles
      .filter((target) => target.role !== source.role)
      .map((target) => ({
        source: source.role,
        target: target.role,
        interaction: getWuxingInteraction(source.element, target.element),
      })),
  );
  const policy = DOMAIN_ANCHORS[domain];
  const spirits: Readonly<Record<string, unknown>> = f.spirits;
  const anchors = f.branches.flatMap((b) => {
    const reasons = [
      ...(policy.relatives.includes(b.relative) ? [`relative:${b.relative}`] : []),
      ...(policy.generals.includes(b.general as string) ? [`general:${b.general}`] : []),
      ...policy.spiritKeys.filter((key) => spirits[key] === b.branch).map((key) => `spirit:${key}`),
    ];
    return reasons.length
      ? [
          {
            branch: b.branch,
            reasons,
            inTransmission: c.transmission.branches.includes(b.branch),
            isVoid: b.xunkong,
            fallsVoid: b.luokong,
          },
        ]
      : [];
  });
  const { primaryAnchor, anchorPriority } = choosePrimary(f, anchors);
  const primaryElement = primaryAnchor
    ? branchElement(primaryAnchor.branch)
    : stemElement(c.dayStem);
  const ghostElement = wuxingGenerates(wuxingControls(primaryElement));
  const rescuers = f.branches
    .filter((b) => wuxingControls(branchElement(b.branch)) === ghostElement)
    .map((b) => b.branch);
  const taboos = f.branches
    .filter((b) => branchElement(b.branch) === ghostElement)
    .map((b) => b.branch);
  return {
    domain,
    roles,
    relations,
    anchors,
    primaryAnchor,
    anchorPriority,
    rescuers,
    taboos,
    lifeAvailable: f.life !== null,
  };
}

function choosePrimary<T extends { readonly branch: number }>(
  f: LiurenFoundation,
  anchors: readonly T[],
) {
  const c = f.chart;
  const priority = [
    ...c.transmission.branches,
    c.lessons[0]?.upper as number,
    c.lessons[2]?.upper as number,
    ...(f.life ? [f.life.natalUpper, f.life.annualUpper] : []),
  ];
  const primaryAnchor =
    priority
      .map((branch) => anchors.find((a) => a.branch === branch))
      .find((a) => a !== undefined) ??
    anchors[0] ??
    null;
  return { primaryAnchor, anchorPriority: priority };
}

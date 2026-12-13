import { DestinyValidationError } from '../../types/errors.js';
import { required } from '../../primitives/checked.js';
import {
  getWuxingInteraction,
  WUXING_ORDER,
  type HexagramDescriptor,
} from '../../primitives/index.js';
import {
  liuyaoNajia,
  sixRelative,
  DOMAIN,
  branchesClash,
  branchesCombine,
  type LiuyaoInput,
} from './rules.js';
import { mod, requireInteger } from './casting.js';
import { externalState } from './external.js';
import type { LiuyaoLines } from './assembly.js';
export function selectUseful(input: LiuyaoInput, lines: LiuyaoLines, original: HexagramDescriptor) {
  const usefulRelative = input.usefulRelative ?? DOMAIN[input.questionDomain];
  const usefulLines = lines.filter((l) =>
    usefulRelative === 'self' ? l.shi : l.relative === usefulRelative,
  );
  const usefulElement =
    usefulLines[0]?.element ??
    WUXING_ORDER.find((e) => sixRelative(original.wuxing, e) === usefulRelative) ??
    required(lines[original.shiLine - 1]).element;
  const roleElements = {
    useful: usefulElement,
    origin: required(
      WUXING_ORDER.find((e) => getWuxingInteraction(e, usefulElement) === 'generates'),
    ),
    taboo: required(
      WUXING_ORDER.find((e) => getWuxingInteraction(e, usefulElement) === 'controls'),
    ),
    enemy: required(
      WUXING_ORDER.find((e) => getWuxingInteraction(usefulElement, e) === 'generates'),
    ),
  };
  return { usefulRelative, usefulLines, roleElements };
}
export function hiddenSpirits(
  input: LiuyaoInput,
  lines: LiuyaoLines,
  original: HexagramDescriptor,
  day: number,
  voids: readonly number[],
) {
  const present = new Set(lines.map((l) => l.relative));
  const hidden = liuyaoNajia(original.palaceTrigram.mask3 * 9)
    .filter((l) => !present.has(sixRelative(original.wuxing, l.element)))
    .map((l) => {
      const flying = required(lines[l.line - 1]);
      const ex = externalState(l.branch, l.element, false, input.monthBranch, day, voids);
      const reasons = [
        ...(getWuxingInteraction(flying.element, l.element) === 'generates'
          ? ['flying_generates_hidden']
          : []),
        ...(flying.external.monthBroken ||
        flying.external.voidState === 'true_void' ||
        branchesClash(flying.branch, day)
          ? ['flying_removed']
          : []),
        ...(l.branch === day || l.branch === input.monthBranch ? ['hidden_at_day_or_month'] : []),
      ];
      return {
        ...l,
        relative: sixRelative(original.wuxing, l.element),
        flyingLine: l.line,
        external: ex,
        revealConditions: reasons,
        revealed: reasons.length > 0 && ex.state !== 'BLOCKED',
      };
    });
  return hidden;
}
export function trineGroups(lines: LiuyaoLines, input: LiuyaoInput, day: number) {
  const activeBranches = [
    ...lines
      .filter((l) => (l.moving || l.external.hiddenMoving) && l.external.state === 'ACTIVE')
      .map((l) => l.branch),
    input.monthBranch,
    day,
  ];
  const trines = [
    [8, 0, 4],
    [11, 3, 7],
    [2, 6, 10],
    [5, 9, 1],
  ]
    .map((branches) => {
      const missing = branches.filter((b) => !activeBranches.includes(b));
      return {
        branches,
        missing,
        state: missing.length === 0 ? 'formed' : missing.length === 1 ? 'waiting_one' : 'absent',
      };
    })
    .filter((t) => t.state !== 'absent');
  return trines;
}
export function responseWindowsFor(input: LiuyaoInput, day: number, usefulLines: LiuyaoLines) {
  const responseDays = requireInteger(input.responseDays ?? 30, 1, 366);
  if (input.anchorUtcMs !== undefined && !Number.isFinite(input.anchorUtcMs))
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid UTC anchor.');
  const responseWindows =
    input.anchorUtcMs === undefined
      ? []
      : Array.from({ length: responseDays }, (_, offset) => {
          const branch = mod(day + offset, 12),
            reasons = usefulLines.flatMap((l) => [
              ...(l.branch === branch ? ['useful_on_duty'] : []),
              ...(branchesClash(l.branch, branch) ? ['clash_release'] : []),
              ...(branchesCombine(l.branch, branch) ? ['combine_trigger'] : []),
            ]);
          return {
            startUtcMs: required(input.anchorUtcMs) + offset * 86400000,
            endUtcMs: required(input.anchorUtcMs) + (offset + 1) * 86400000,
            branch,
            reasons,
            confidence: 'heuristic' as const,
          };
        }).filter((w) => w.reasons.length > 0);
  return responseWindows;
}

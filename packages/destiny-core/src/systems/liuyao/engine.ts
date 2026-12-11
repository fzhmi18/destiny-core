import { required } from '../../primitives/checked.js';
import type { SeededRng } from '../../kernel/index.js';
import { assembleLiuyao } from './assembly.js';
import { externalEffects, movingEffects, returnEffects } from './effects.js';
import { selectUseful, hiddenSpirits, trineGroups, responseWindowsFor } from './diagnostics.js';
import { branchesClash, type LiuyaoInput } from './rules.js';
import { mod } from './casting.js';
export * from './casting.js';
export * from './rules.js';
export function evaluateLiuyao(input: LiuyaoInput, rng?: SeededRng) {
  const { cast, original, changed, voids, day, lines } = assembleLiuyao(input, rng);
  const effects = [
    ...externalEffects(lines, input, day),
    ...movingEffects(lines),
    ...returnEffects(lines, voids),
  ];
  const { usefulRelative, usefulLines, roleElements } = selectUseful(input, lines, original);
  const hidden = hiddenSpirits(input, lines, original, day, voids);
  const trines = trineGroups(lines, input, day);
  const responseWindows = responseWindowsFor(input, day, usefulLines);
  const moving = lines.filter((l) => l.transformed);
  const fuyin =
    moving.length > 0 && moving.every((l) => l.branch === required(l.transformed).branch);
  const fanyin =
    moving.length > 0 &&
    moving.every((l) => branchesClash(l.branch, required(l.transformed).branch));
  const shi = required(lines[original.shiLine - 1]);
  return {
    cast,
    original,
    changed,
    monthBranch: input.monthBranch,
    dayGanzhi: input.dayGanzhi,
    voids,
    lines,
    effects,
    usefulRelative,
    usefulLines: usefulLines.map((l) => l.line),
    roleElements,
    hidden,
    trines,
    fuyin,
    fanyin,
    guashenBranch: mod(
      ((cast.mask6 >> (original.shiLine - 1)) & 1 ? 0 : 6) + original.shiLine - 1,
      12,
    ),
    shiBranch: shi.branch,
    responseWindows,
    ruleProfile: 'zengshan_positional_v1',
    ambiguities:
      input.questionDomain === 'marriage_romance' && !input.usefulRelative
        ? ['marriage_target_requires_role_override']
        : [],
  };
}

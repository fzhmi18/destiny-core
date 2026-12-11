import { required } from '../../primitives/checked.js';
import { describeHexagram, getXunkongBranches } from '../../primitives/index.js';
import type { SeededRng } from '../../kernel/index.js';
import { castHexagram, mod, requireInteger } from './casting.js';
import { DOMAIN, liuyaoNajia, sixRelative, type LiuyaoInput } from './rules.js';
import { externalState } from './external.js';
export function assembleLiuyao(input: LiuyaoInput, rng?: SeededRng) {
  requireInteger(input.monthBranch, 0, 11);
  requireInteger(input.dayGanzhi, 0, 59);
  if (!Object.hasOwn(DOMAIN, input.questionDomain)) throw new TypeError('QuestionDomain required.');
  const cast = castHexagram(input.cast, rng),
    original = describeHexagram(cast.mask6),
    changed = describeHexagram(cast.changedMask);
  const voids = getXunkongBranches(input.dayGanzhi),
    day = input.dayGanzhi % 12;
  const changedLines = liuyaoNajia(cast.changedMask);
  const spiritStart = required([0, 0, 1, 1, 2, 3, 4, 4, 5, 5][input.dayGanzhi % 10]);
  const lines = liuyaoNajia(cast.mask6).map((l) => {
    const moving = cast.movingLines.includes(l.line);
    const transformed = required(changedLines[l.line - 1]);
    return {
      ...l,
      relative: sixRelative(original.wuxing, l.element),
      spirit: mod(spiritStart + l.line - 1, 6),
      moving,
      shi: l.line === original.shiLine,
      ying: l.line === original.yingLine,
      external: externalState(l.branch, l.element, moving, input.monthBranch, day, voids),
      transformed: moving
        ? {
            ...transformed,
            relative: sixRelative(original.wuxing, transformed.element),
            external: externalState(
              transformed.branch,
              transformed.element,
              true,
              input.monthBranch,
              day,
              voids,
            ),
          }
        : null,
    };
  });
  return { cast, original, changed, voids, day, lines };
}
export type LiuyaoLines = ReturnType<typeof assembleLiuyao>['lines'];

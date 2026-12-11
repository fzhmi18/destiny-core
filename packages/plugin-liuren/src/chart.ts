import { getXunkongBranches } from 'destiny-core/primitives';
import { assertIndex, branchElement, controls, mod12, stemElement } from './math.js';
import { LiurenRuleProfileSchema } from './profile.js';
import type { LiurenRuleProfile } from './profile.js';
import { STEM_PALACES } from './registries/foundation.registry.js';
import { selectTransmission } from './transmissions.js';
import type { Lesson, LiurenChart } from './types.js';

function lesson(
  index: number,
  lower: number,
  lowerKind: Lesson['lowerKind'],
  upper: number,
): Lesson {
  const lowerElement = lowerKind === 'stem' ? stemElement(lower) : branchElement(lower);
  const upperElement = branchElement(upper);
  const direction = controls(lowerElement, upperElement)
    ? 'lower_controls_upper'
    : controls(upperElement, lowerElement)
      ? 'upper_controls_lower'
      : 'none';
  return {
    index,
    lower,
    lowerKind,
    lowerPalace: lowerKind === 'stem' ? (STEM_PALACES[lower] as number) : lower,
    upper,
    lowerElement,
    direction,
  };
}

/** Time-independent standard chart. No invented historical date or hour. */
export function buildLiurenChart(
  dayGanzhiIndex: number,
  offset: number,
  rawProfile: LiurenRuleProfile,
): LiurenChart {
  assertIndex(dayGanzhiIndex, 59, 'dayGanzhiIndex');
  assertIndex(offset, 11, 'offset');
  const profile = LiurenRuleProfileSchema.parse(rawProfile);
  const dayStem = dayGanzhiIndex % 10;
  const dayBranch = dayGanzhiIndex % 12;
  const stemPalace = STEM_PALACES[dayStem] as number;
  const heaven = Array.from({ length: 12 }, (_, b) => mod12(b + offset));
  const earth = Array.from({ length: 12 }, (_, b) => mod12(b - offset));
  const h = (b: number) => heaven[b] as number;
  const lessons = [
    lesson(0, dayStem, 'stem', h(stemPalace)),
    lesson(1, h(stemPalace), 'branch', h(h(stemPalace))),
    lesson(2, dayBranch, 'branch', h(dayBranch)),
    lesson(3, h(dayBranch), 'branch', h(h(dayBranch))),
  ];
  const base = {
    dayGanzhiIndex,
    dayStem,
    dayBranch,
    offset,
    profile,
    heaven,
    earth,
    stemPalace,
    lessons,
    voidBranches: getXunkongBranches(dayGanzhiIndex),
  };
  return { ...base, transmission: selectTransmission(base) };
}

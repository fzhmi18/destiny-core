import { getWuxingInteraction } from 'destiny-core/primitives';
import { branchElement, mod12, mod60, stemElement } from './math.js';
import type { LiurenInput } from './profile.js';
import { GENERAL_CODES, NOBLEMAN_SONGS } from './registries/foundation.registry.js';
import type { LiurenChart } from './types.js';

const RELATIVE = {
  same: 'sibling',
  generates: 'child',
  generated_by: 'parent',
  controls: 'wealth',
  controlled_by: 'official',
} as const;
export function relativeToDay(c: LiurenChart, branch: number) {
  return RELATIVE[getWuxingInteraction(stemElement(c.dayStem), branchElement(branch))];
}
export function hiddenStem(c: LiurenChart, branch: number): number | null {
  const start = (Math.floor(c.dayGanzhiIndex / 10) * 10) % 12;
  const distance = mod12(branch - start);
  return distance < 10 ? distance : null;
}
export function arrangeGenerals(c: LiurenChart, isDaytime: boolean) {
  const song = NOBLEMAN_SONGS[c.profile.noblemanSong];
  const nobleman = song[isDaytime ? 'day' : 'night'][c.dayStem] as number;
  const noblemanEarth = c.earth[nobleman] as number;
  const direction = noblemanEarth >= 5 && noblemanEarth <= 10 ? -1 : 1;
  const byHeaven = Array.from({ length: 12 }, (_, b) => {
    const earth = c.earth[b] as number;
    return GENERAL_CODES[
      mod12((earth - noblemanEarth) * direction)
    ] as (typeof GENERAL_CODES)[number];
  });
  return {
    nobleman,
    noblemanEarth,
    direction,
    byHeaven,
    dayNobleman: song.day[c.dayStem] as number,
    nightNobleman: song.night[c.dayStem] as number,
  };
}
export function decorateBranches(c: LiurenChart, generals: ReturnType<typeof arrangeGenerals>) {
  return Array.from({ length: 12 }, (_, branch) => ({
    branch,
    earth: c.earth[branch] as number,
    general: generals.byHeaven[branch],
    hiddenStem: hiddenStem(c, branch),
    relative: relativeToDay(c, branch),
    xunkong: c.voidBranches.includes(branch),
    /** Heavenly branch falls onto a void earth palace; kept separate from intrinsic void. */
    luokong: c.voidBranches.includes(c.earth[branch] as number),
    /** Xiankong and luokong name the same empty footing in this edition. */
    xiankong: c.voidBranches.includes(c.earth[branch] as number),
  }));
}
export function annualLife(c: LiurenChart, participant: LiurenInput['participant']) {
  if (!participant) return null;
  const step = participant.nominalAge - 1;
  const annualGanzhiIndex = mod60(participant.gender === 'male' ? 2 + step : 8 - step);
  return {
    ...participant,
    natalBranch: participant.birthYearGanzhiIndex % 12,
    natalUpper: c.heaven[participant.birthYearGanzhiIndex % 12] as number,
    annualGanzhiIndex,
    annualBranch: annualGanzhiIndex % 12,
    annualUpper: c.heaven[annualGanzhiIndex % 12] as number,
  };
}

import { branchElement, controls, mod12, stemElement } from './math.js';
import { STEM_PALACES } from './registries/foundation.registry.js';
import type { Lesson, LiurenChart, ShehaiCandidate } from './types.js';

type BaseChart = Omit<LiurenChart, 'transmission'>;
export function seasonRank(palace: number): number {
  return mod12(palace - 2) % 3;
}

/** Walk forward from the lower earth palace to the upper's home, including both endpoints. */
export function traceShehai(candidate: Lesson): ShehaiCandidate {
  const upperElement = branchElement(candidate.upper);
  const harms = (element: ReturnType<typeof branchElement>) =>
    candidate.direction === 'lower_controls_upper'
      ? controls(element, upperElement)
      : controls(upperElement, element);
  const distance = mod12(candidate.upper - candidate.lowerPalace);
  const steps = Array.from({ length: distance + 1 }, (_, i) => {
    const palace = mod12(candidate.lowerPalace + i);
    // The source's Hai-on-Chou example counts five AFTER leaving Chou, not six.
    const inTransit = i > 0 && i < distance;
    const branchHarm = inTransit && harms(branchElement(palace));
    const lodgedStemHarms = STEM_PALACES.flatMap((p, s) =>
      inTransit && p === palace && harms(stemElement(s)) ? [s] : [],
    );
    return {
      palace,
      branchHarm,
      lodgedStemHarms,
      harmCount: Number(branchHarm) + lodgedStemHarms.length,
    };
  });
  return {
    upper: candidate.upper,
    fromPalace: candidate.lowerPalace,
    direction: candidate.direction,
    steps,
    stepCount: distance,
    depth: steps.reduce((n, s) => n + s.harmCount, 0),
    seasonRank: seasonRank(candidate.lowerPalace),
  };
}

export function chooseShehai(chart: BaseChart, lessons: readonly Lesson[]) {
  const ledger = lessons.map(traceShehai);
  const deep = chart.profile.shehaiPolicy === 'depth_then_mengzhongji';
  const maxDepth = Math.max(...ledger.map((c) => c.depth));
  const byDepth = deep ? ledger.filter((c) => c.depth === maxDepth) : ledger;
  const rank = Math.min(...byDepth.map((c) => c.seasonRank));
  const finalists = byDepth.filter((c) => c.seasonRank === rank);
  const preferred = chart.lessons[chart.dayStem % 2 === 0 ? 0 : 2]?.upper;
  const chosen = finalists.find((c) => c.upper === preferred) ?? finalists[0];
  if (!chosen) throw new Error('Empty Shehai candidates');
  const subtype =
    byDepth.length === 1 ? 'depth' : rank === 0 ? 'jianji' : rank === 1 ? 'chawei' : 'zhui_xia';
  return {
    first: chosen.upper,
    ledger,
    subtype,
    decision: [
      deep ? 'depth_first' : 'season_direct',
      `max_depth:${maxDepth}`,
      `season_rank:${rank}`,
      `finalists:${finalists.map((c) => c.upper).join(',')}`,
      chart.dayStem % 2 === 0 ? 'tie_day_yang' : 'tie_day_yin',
    ],
  };
}

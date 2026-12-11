import { deriveWuxingChangshengStage, getWuxingInteraction } from 'destiny-core/primitives';
import type { LiurenFoundation } from './casting.js';
import { branchElement, interaction, mod12, stemElement } from './math.js';
import {
  BRANCH_COMBINE,
  BRANCH_HARM,
  GRAVE_BY_ELEMENT,
  PUNISHMENT,
  GOOD_GENERAL_CODES,
  STRENGTH_BY_RELATION,
} from './registries/foundation.registry.js';
import type { LiurenFacts } from './predicate.js';

function seasonStrength(element: ReturnType<typeof branchElement>, month: number) {
  const season = branchElement(month);
  const relation = getWuxingInteraction(season, element);
  return STRENGTH_BY_RELATION[relation];
}
function goodStrengths(f: LiurenFoundation) {
  return [
    { key: 'day', element: stemElement(f.chart.dayStem) },
    { key: 'branch', element: branchElement(f.chart.dayBranch) },
    { key: 'first', element: branchElement(f.chart.transmission.branches[0]) },
  ]
    .filter((item) => ['wang', 'xiang'].includes(seasonStrength(item.element, f.spirits.yuejian)))
    .map((item) => item.key);
}
export function collectLiurenFacts(f: LiurenFoundation): LiurenFacts {
  const c = f.chart;
  const [first, middle, last] = c.transmission.branches;
  const dayUpper = c.lessons[0]?.upper as number;
  const branchUpper = c.lessons[2]?.upper as number;
  const dayElement = stemElement(c.dayStem);
  const active = [...c.lessons.map((l) => l.upper), ...c.transmission.branches];
  return {
    day: c.dayStem,
    dayBranch: c.dayBranch,
    stemPalace: c.stemPalace,
    offset: c.offset,
    method: c.transmission.method,
    subtype: c.transmission.subtype,
    first,
    middle,
    last,
    trans: c.transmission.branches,
    active,
    uniqueActiveCount: new Set(active).size,
    transAllDistinct: new Set(c.transmission.branches).size === 3,
    lessonUppers: c.lessons.map((l) => l.upper),
    xunQi: [1, 1, 0, 0, 11, 11][Math.floor(c.dayGanzhiIndex / 10)] as number,
    taisui: f.spirits.taisui,
    monthGeneral: f.casting.monthGeneral,
    tianma: f.spirits.tianma,
    dayBranchCardinal: c.dayBranch % 3 === 0,
    hourCardinal: f.casting.hourBranch % 3 === 0,
    branchUpperCardinal: branchUpper % 3 === 0,
    goodStrengths: goodStrengths(f),
    dayUpper,
    branchUpper,
    dayUpper2: c.lessons[1]?.upper as number,
    branchUpper2: c.lessons[3]?.upper as number,
    firstStep: mod12(middle - first),
    lastStep: mod12(last - middle),
    firstElement: branchElement(first),
    dayElement,
    ...transmissionFacts(f),
    ...spiritFacts(f),
  };
}

function transmissionFacts(f: LiurenFoundation): LiurenFacts {
  const c = f.chart;
  const [first, middle, last] = c.transmission.branches;
  const dayUpper = c.lessons[0]?.upper as number;
  const branchUpper = c.lessons[2]?.upper as number;
  const dayElement = stemElement(c.dayStem);
  const at = (b: number) => f.branches[b] as LiurenFoundation['branches'][number];
  const rel = (b: number) => getWuxingInteraction(dayElement, branchElement(b));
  const active = [...c.lessons.map((l) => l.upper), ...c.transmission.branches];
  const transGenerals = c.transmission.branches.map((b) => at(b).general as string);
  return {
    firstRel: rel(first),
    middleRel: rel(middle),
    lastRel: rel(last),
    dayUpperRel: rel(dayUpper),
    branchUpperRel: getWuxingInteraction(branchElement(c.dayBranch), branchElement(branchUpper)),
    allYang: active.every((b) => b % 2 === 0),
    allYin: active.every((b) => b % 2 === 1),
    allNativeWealth: c.transmission.branches.every((b) => rel(b) === 'controls'),
    allNativeGhost: c.transmission.branches.every((b) => rel(b) === 'controlled_by'),
    allNativeChild: c.transmission.branches.every((b) => rel(b) === 'generates'),
    firstToMiddle: interaction(first, middle),
    middleToLast: interaction(middle, last),
    lastToFirst: interaction(last, first),
    middleToFirst: interaction(middle, first),
    lastToMiddle: interaction(last, middle),
    allMeng: c.transmission.branches.every((b) => b % 3 === 2),
    allZhong: c.transmission.branches.every((b) => b % 3 === 0),
    allJi: c.transmission.branches.every((b) => b % 3 === 1),
    firstVoid: at(first).xunkong,
    middleVoid: at(middle).xunkong,
    lastVoid: at(last).xunkong,
    firstFallsVoid: at(first).luokong,
    dayUpperVoid: at(dayUpper).xunkong,
    branchUpperVoid: at(branchUpper).xunkong,
    firstGeneral: at(first).general as string,
    dayGeneral: at(dayUpper).general as string,
    branchGeneral: at(branchUpper).general as string,
    transGenerals,
    firstGood: GOOD_GENERAL_CODES.includes(at(first).general as string),
    dayGood: GOOD_GENERAL_CODES.includes(at(dayUpper).general as string),
    branchGood: GOOD_GENERAL_CODES.includes(at(branchUpper).general as string),
    dayStrength: seasonStrength(dayElement, f.spirits.yuejian),
    branchStrength: seasonStrength(branchElement(c.dayBranch), f.spirits.yuejian),
    firstStrength: seasonStrength(branchElement(first), f.spirits.yuejian),
    lastStrength: seasonStrength(branchElement(last), f.spirits.yuejian),
  };
}

function spiritFacts(f: LiurenFoundation): LiurenFacts {
  const c = f.chart;
  const [first, middle, last] = c.transmission.branches;
  const dayUpper = c.lessons[0]?.upper as number;
  const branchUpper = c.lessons[2]?.upper as number;
  const dayElement = stemElement(c.dayStem);
  const at = (b: number) => f.branches[b] as LiurenFoundation['branches'][number];
  const grave = GRAVE_BY_ELEMENT[dayElement];
  const xunHead = (Math.floor(c.dayGanzhiIndex / 10) * 10) % 12;
  const active = [...c.lessons.map((l) => l.upper), ...c.transmission.branches];
  return {
    dayLu: f.spirits.dayLu,
    dayDe: f.spirits.dayDe,
    yima: f.spirits.yima,
    dingma: f.spirits.dingma,
    grave,
    firstEarth: c.earth[first] as number,
    xunHead,
    xunTail: mod12(xunHead + 9),
    voids: c.voidBranches,
    firstHidden: at(first).hiddenStem,
    transHidden: c.transmission.branches.flatMap((b) =>
      at(b).hiddenStem === null ? [] : [at(b).hiddenStem as number],
    ),
    transAllNoble: active.every(
      (b) => b === f.generals.dayNobleman || b === f.generals.nightNobleman,
    ),
    nobleman: f.generals.nobleman,
    oppositeNobleman: f.casting.isDaytime ? f.generals.nightNobleman : f.generals.dayNobleman,
    noblemanEarth: f.generals.noblemanEarth,
    noblemanForward: f.generals.direction === 1,
    dayBefore: mod12(c.stemPalace - 1),
    dayAfter: mod12(c.stemPalace + 1),
    branchBefore: mod12(c.dayBranch - 1),
    branchAfter: mod12(c.dayBranch + 1),
    headUpper: c.heaven[xunHead] as number,
    dayCombine: BRANCH_COMBINE[c.stemPalace] as number,
    branchCombine: BRANCH_COMBINE[c.dayBranch] as number,
    upperCombine: BRANCH_COMBINE[dayUpper] as number,
    upperHarm: BRANCH_HARM[dayUpper] as number,
    upperPunishment: PUNISHMENT[dayUpper] as number,
    dayUpperStage: deriveWuxingChangshengStage(dayElement, dayUpper).stageCode,
    branchUpperStage: deriveWuxingChangshengStage(branchElement(c.dayBranch), branchUpper)
      .stageCode,
    firstGrave: GRAVE_BY_ELEMENT[branchElement(first)],
    lastGrave: GRAVE_BY_ELEMENT[branchElement(last)],
    lowerThieves: c.lessons.filter((l) => l.direction === 'lower_controls_upper').length,
    upperAttacks: c.lessons.filter((l) => l.direction === 'upper_controls_lower').length,
    heavenAtYin: c.heaven[2] as number,
    heavenAtHai: c.heaven[11] as number,
    bingfu: f.spirits.bingfu,
    sangmen: f.spirits.sangmen,
    diaoke: f.spirits.diaoke,
    firstChong: mod12(first + 6),
    middleChong: mod12(middle + 6),
    lastChong: mod12(last + 6),
  };
}

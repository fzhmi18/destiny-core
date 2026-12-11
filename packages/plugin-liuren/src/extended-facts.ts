import { getWuxingInteraction, wuxingGenerates } from 'destiny-core/primitives';
import { hiddenStem } from './adornments.js';
import type { LiurenFoundation } from './casting.js';
import { branchElement, controls, mod12, stemElement } from './math.js';
import {
  GENERAL_CODES,
  GENERAL_ELEMENTS,
  GRAVE_BY_ELEMENT,
} from './registries/foundation.registry.js';
import type { LiurenFacts } from './predicate.js';

export function extendedFacts(f: LiurenFoundation): LiurenFacts {
  const c = f.chart;
  const [first, middle, last] = c.transmission.branches;
  const day = stemElement(c.dayStem);
  const branchUpper = c.lessons[2]?.upper as number;
  const branchUpper2 = c.lessons[3]?.upper as number;
  const dayUpper2 = c.lessons[1]?.upper as number;
  const upper = (b: number) => c.heaven[b] as number;
  const generalElement = (b: number) =>
    GENERAL_ELEMENTS[
      GENERAL_CODES.indexOf(f.generals.byHeaven[b] as (typeof GENERAL_CODES)[number])
    ] as ReturnType<typeof branchElement>;
  const tigerBranch = f.generals.byHeaven.indexOf('tiger');
  const tigerHidden = hiddenStem(c, tigerBranch);
  const active = [...c.lessons.map((l) => l.upper), first, middle, last];
  return {
    ...lifeFacts(f),
    lastEarth: c.earth[last] as number,
    middleGrave: GRAVE_BY_ELEMENT[branchElement(middle)],
    dayUpper2Rel: relationOf(dayUpper2, c.lessons[0]?.upper as number),
    branchUpperDayRel: relationToDay(branchUpper),
    branchUpper2DayRel: relationToDay(branchUpper2),
    activeGenerals: active.map((b) => f.generals.byHeaven[b] as string),
    warriorBranch: f.generals.byHeaven.indexOf('warrior'),
    dayNobleman: f.generals.dayNobleman,
    nightNobleman: f.generals.nightNobleman,
    dayNoblemanUpper: upper(f.generals.dayNobleman),
    nightNoblemanUpper: upper(f.generals.nightNobleman),
    dayNoblemanUnderAttack: controls(
      branchElement(c.earth[f.generals.dayNobleman] as number),
      branchElement(f.generals.dayNobleman),
    ),
    nightNoblemanUnderAttack: controls(
      branchElement(c.earth[f.generals.nightNobleman] as number),
      branchElement(f.generals.nightNobleman),
    ),
    dayNoblemanVoid: c.voidBranches.includes(f.generals.dayNobleman),
    nightNoblemanVoid: c.voidBranches.includes(f.generals.nightNobleman),
    graveGeneral: f.generals.byHeaven[GRAVE_BY_ELEMENT[day]] as string,
    graveEarth: c.earth[GRAVE_BY_ELEMENT[day]] as number,
    firstDayBreak: first === mod12(c.dayBranch + 6),
    dayHuagai: mod12(f.spirits.yima + 2),
    branchGrave: GRAVE_BY_ELEMENT[branchElement(c.dayBranch)],
    tigerControlsDay: controls(branchElement(tigerBranch), day),
    doctorPresent: active.some((b) => branchElement(b) === wuxingGenerates(day)),
    tigerHiddenGhost: tigerHidden !== null && controls(stemElement(tigerHidden), day),
    firstAttackedBelow: controls(branchElement(c.earth[first] as number), branchElement(first)),
    firstAttackedAbove: controls(branchElement(upper(first)), branchElement(first)),
    firstGeneralAttacks: controls(generalElement(first), branchElement(first)),
    firstInternalWar:
      controls(branchElement(first), generalElement(first)) &&
      controls(branchElement(c.earth[first] as number), branchElement(first)),
    dayEarth: c.earth[c.stemPalace] as number,
    branchEarth: c.earth[c.dayBranch] as number,
  };
  function relationToDay(b: number) {
    if (controls(day, branchElement(b))) return 'controls';
    if (controls(branchElement(b), day)) return 'controlled_by';
    return 'other';
  }
  function relationOf(a: number, b: number) {
    // A second-level deity that drains the first is a repeated drain.
    return getWuxingInteraction(branchElement(b), branchElement(a));
  }
}
function lifeFacts(f: LiurenFoundation): LiurenFacts {
  if (!f.life) return {};
  return {
    lifeNatal: f.life.natalBranch,
    lifeAnnual: f.life.annualBranch,
    lifeNatalUpper: f.life.natalUpper,
    lifeAnnualUpper: f.life.annualUpper,
  };
}

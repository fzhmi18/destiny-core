import { deriveWuxingChangshengStage, getWuxingInteraction } from 'destiny-core/primitives';
import type { Wuxing } from 'destiny-core/primitives';
import type { LiurenFoundation } from './casting.js';
import { branchElement, controls, mod12, stemElement } from './math.js';
import {
  BRANCH_HARM,
  COMBINATION_ELEMENTS,
  GENERAL_CODES,
  GENERAL_ELEMENTS,
  TAI_BY_ELEMENT,
  STRENGTH_BY_RELATION,
  COMBINATION_SIX_HARMONY,
} from './registries/foundation.registry.js';
import type { LiurenFacts } from './predicate.js';

export function combinedTransmissionElements(f: LiurenFoundation): readonly Wuxing[] {
  const trans = f.chart.transmission.branches;
  const combined = COMBINATION_ELEMENTS.find((entry) =>
    entry.branches.every((b) => trans.includes(b)),
  );
  return combined ? [combined.element] : trans.map(branchElement);
}
export function bifaStructuralFacts(f: LiurenFoundation): LiurenFacts {
  const c = f.chart;
  const dayElement = stemElement(c.dayStem);
  const branch = branchElement(c.dayBranch);
  const dayUpper = c.lessons[0]?.upper as number;
  const branchUpper = c.lessons[2]?.upper as number;
  const trans = combinedTransmissionElements(f);
  const ghost = trans.filter((e) => controls(e, dayElement));
  const active = [...c.lessons.map((l) => l.upper), ...c.transmission.branches];
  const noblemen = [f.generals.dayNobleman, f.generals.nightNobleman];
  const dayUpperGeneral = GENERAL_ELEMENTS[
    GENERAL_CODES.indexOf(f.generals.byHeaven[dayUpper] as (typeof GENERAL_CODES)[number])
  ] as Wuxing;
  const branchRelation = (e: Wuxing) => getWuxingInteraction(branch, e);
  return {
    allWealth: trans.every((e) => controls(dayElement, e)),
    allGhost: trans.every((e) => controls(e, dayElement)),
    allChild: trans.every((e) => getWuxingInteraction(dayElement, e) === 'generates'),
    ghostsRescuedAtDayOrBranch:
      ghost.length > 0 &&
      ghost.every((e) => [dayUpper, branchUpper].some((b) => controls(branchElement(b), e))),
    branchControlsDayUpper: controls(branch, branchElement(dayUpper)),
    earthControlsDayUpper: controls(
      branchElement(c.earth[dayUpper] as number),
      branchElement(dayUpper),
    ),
    dayUpperGeneratesGeneral:
      getWuxingInteraction(branchElement(dayUpper), dayUpperGeneral) === 'generates',
    transmissionsFeedDayDrainBranch: trans.every(
      (e) =>
        getWuxingInteraction(dayElement, e) === 'generated_by' && branchRelation(e) === 'generates',
    ),
    transmissionsDrainDayFeedBranch: trans.every(
      (e) =>
        getWuxingInteraction(dayElement, e) === 'generates' && branchRelation(e) === 'generated_by',
    ),
    dayUpperControlsBranch: controls(branchElement(dayUpper), branch),
    firstHarmsPresentNoble: noblemen.some(
      (b) => active.includes(b) && BRANCH_HARM[c.transmission.branches[0]] === b,
    ),
    dayNoblemanInNight: !inDay(c.earth[f.generals.dayNobleman] as number),
    nightNoblemanInDay: inDay(c.earth[f.generals.nightNobleman] as number),
    upperPair: [dayUpper, branchUpper],
    middleVoidOrFalls:
      f.branches[c.transmission.branches[1]]?.xunkong === true ||
      f.branches[c.transmission.branches[1]]?.luokong === true,
    lastVoidOrFalls:
      f.branches[c.transmission.branches[2]]?.xunkong === true ||
      f.branches[c.transmission.branches[2]]?.luokong === true,
    combinationSixHarmony: [dayUpper, branchUpper].includes(
      COMBINATION_SIX_HARMONY[trans[0] as Wuxing],
    ),
    firstStage: deriveWuxingChangshengStage(dayElement, c.transmission.branches[0]).stageCode,
    lastStage: deriveWuxingChangshengStage(dayElement, c.transmission.branches[2]).stageCode,
    tai: TAI_BY_ELEMENT[dayElement],
    shengqi: mod12(f.spirits.yuejian - 2),
    siqi: mod12(f.spirits.yuejian + 4),
    seasonGate: mod12(Math.floor(mod12(f.spirits.yuejian - 2) / 3) * 3 + 1),
    mutualProsperity:
      deriveWuxingChangshengStage(branch, dayUpper).stageCode === 'diwang' &&
      deriveWuxingChangshengStage(dayElement, branchUpper).stageCode === 'diwang',
    ...transmissionStrength(f, trans[0] as Wuxing),
  };
}
function inDay(b: number): boolean {
  return b >= 3 && b < 9;
}
function transmissionStrength(f: LiurenFoundation, element: Wuxing): LiurenFacts {
  const relation = getWuxingInteraction(branchElement(f.spirits.yuejian), element);
  return {
    transmissionStrength: STRENGTH_BY_RELATION[relation],
  };
}

import { branchElement, controls, mod12, stemElement } from './math.js';
import {
  HORSE_BY_BRANCH,
  PUNISHMENT,
  STEM_COMBINE,
  STEM_PALACES,
} from './registries/foundation.registry.js';
import { chooseShehai } from './shehai.js';
import type { Lesson, LiurenChart, LiurenMethod, Transmission, Triple } from './types.js';

type BaseChart = Omit<LiurenChart, 'transmission'>;
const unique = (lessons: readonly Lesson[]) =>
  lessons.filter((l, i) => lessons.findIndex((x) => x.upper === l.upper) === i);
function output(
  method: LiurenMethod,
  subtype: string,
  branches: Triple,
  candidates: readonly number[] = [],
  shehai: Transmission['shehai'] = [],
  decision: readonly string[] = [],
): Transmission {
  return { method, subtype, branches, candidates, shehai, decision };
}
function chain(c: BaseChart, first: number): Triple {
  const middle = c.heaven[first] as number;
  return [first, middle, c.heaven[middle] as number];
}
function fuyin(c: BaseChart, direct: readonly Lesson[]): Transmission {
  const yang = c.dayStem % 2 === 0;
  const first = direct[0]?.upper ?? (c.lessons[yang ? 0 : 2]?.upper as number);
  const penalty = PUNISHMENT[first] as number;
  const middle =
    penalty === first
      ? (c.lessons[first === c.lessons[0]?.upper ? 2 : 0]?.upper as number)
      : penalty;
  const lastPenalty = PUNISHMENT[middle] as number;
  const last = lastPenalty === middle ? mod12(middle + 6) : lastPenalty;
  return output('fuyin', direct.length ? 'you_ke' : yang ? 'zi_ren' : 'zi_xin', [
    first,
    middle,
    last,
  ]);
}
function directUse(c: BaseChart, candidates: readonly Lesson[]): Transmission {
  const ids = candidates.map((l) => l.upper);
  if (candidates.length === 1)
    return output(
      'zeike',
      candidates[0]?.direction === 'lower_controls_upper' ? 'chongshen' : 'yuanshou',
      chain(c, ids[0] as number),
      ids,
    );
  const same = candidates.filter((l) => l.upper % 2 === c.dayStem % 2);
  if (same.length === 1) return output('biyong', 'zhiyi', chain(c, same[0]?.upper as number), ids);
  const choice = chooseShehai(c, same.length ? same : candidates);
  return output(
    'shehai',
    choice.subtype,
    chain(c, choice.first),
    ids,
    choice.ledger,
    choice.decision,
  );
}
function remote(c: BaseChart): Transmission | undefined {
  const day = stemElement(c.dayStem);
  const uppers = unique(c.lessons);
  const attacking = uppers.filter((l) => controls(branchElement(l.upper), day));
  const defending = uppers.filter((l) => controls(day, branchElement(l.upper)));
  const choices = attacking.length ? attacking : defending;
  if (!choices.length) return undefined;
  const first = choices.find((l) => l.upper % 2 === c.dayStem % 2) ?? choices[0];
  return output(
    'yaoke',
    attacking.length ? 'haoshi' : 'danshe',
    chain(c, first?.upper as number),
    choices.map((l) => l.upper),
  );
}
function noConflict(c: BaseChart): Transmission {
  const yang = c.dayStem % 2 === 0;
  const dayUpper = c.lessons[0]?.upper as number;
  const branchUpper = c.lessons[2]?.upper as number;
  if (c.offset === 6)
    return output('fanyin', 'jinglan', [
      HORSE_BY_BRANCH[c.dayBranch] as number,
      branchUpper,
      dayUpper,
    ]);
  if (c.stemPalace === c.dayBranch) {
    const first = yang ? mod12(dayUpper + 2) : mod12((c.lessons[3]?.upper as number) - 2);
    return output('bazhuan', yang ? 'yang' : 'yin', [first, dayUpper, dayUpper]);
  }
  const distant = remote(c);
  if (distant) return distant;
  if (unique(c.lessons).length === 3) {
    return bieze(c, yang, dayUpper);
  }
  if (unique(c.lessons).length !== 4)
    throw new Error('No classical transmission method applies to this lesson structure.');
  return maoxing(c, yang, dayUpper, branchUpper);
}
function bieze(c: BaseChart, yang: boolean, dayUpper: number) {
  const spousePalace = STEM_PALACES[STEM_COMBINE[c.dayStem] as number] as number;
  const first = yang ? (c.heaven[spousePalace] as number) : mod12(c.dayBranch + 4);
  return output('bieze', yang ? 'gang_san' : 'rou_liu', [first, dayUpper, dayUpper]);
}
function maoxing(c: BaseChart, yang: boolean, dayUpper: number, branchUpper: number) {
  return output(
    'maoxing',
    yang ? 'maoxing' : 'hushi',
    yang
      ? [c.heaven[9] as number, branchUpper, dayUpper]
      : [c.earth[9] as number, dayUpper, branchUpper],
  );
}

/** Explicit special plate guards followed by lower-thief precedence. */
export function selectTransmission(c: BaseChart): Transmission {
  const thieves = unique(c.lessons.filter((l) => l.direction === 'lower_controls_upper'));
  const uppers = unique(c.lessons.filter((l) => l.direction === 'upper_controls_lower'));
  const candidates = thieves.length ? thieves : uppers;
  if (c.offset === 0) return fuyin(c, candidates);
  if (!candidates.length) return noConflict(c);
  const chosen = directUse(c, candidates);
  return c.offset === 6
    ? {
        ...chosen,
        method: 'fanyin',
        subtype: chosen.subtype,
        decision: [...chosen.decision, `underlying_method:${chosen.method}`],
      }
    : chosen;
}

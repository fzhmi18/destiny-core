import { DestinyValidationError } from '../../types/errors.js';
import { QIMEN_HALF_TERMS } from './foundation.registry.js';
import { findSolarTermInYearUtcMs, computeEquationOfTimeSeconds } from '../../kernel/index.js';
import type { CanonicalTimeContext, SolarTermCode } from '../../kernel/index.js';
import { required } from '../../primitives/checked.js';
import { mod } from '../liuyao/engine.js';

export interface ZhirunHalfYear {
  readonly startDay: number;
  readonly endDay: number;
  readonly solstice: 'dongzhi' | 'xiazhi';
}
/** Tongzong v1: five days per yuan, three yuan per term; repeat only
 * Mangzhong/Daxue before the next solstice. Civil-day convention: nine
 * elapsed days of advance triggers a fifteen-day intercalation.
 */
export function resolveZhirunHalfYear(day: number, half: ZhirunHalfYear) {
  const length = half.endDay - half.startDay;
  if (
    ![180, 195].includes(length) ||
    !Number.isInteger(day) ||
    day < half.startDay ||
    day >= half.endDay
  )
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid Zhirun half-year or day.');
  const elapsed = day - half.startDay;
  const block = Math.floor(elapsed / 15);
  return {
    term: required(QIMEN_HALF_TERMS[half.solstice][Math.min(block, 11)]),
    yuan: Math.floor(mod(elapsed, 15) / 5),
    intercalary: block === 12,
    upperYuanStartDay: half.startDay + block * 15,
    halfYearDays: length,
  };
}
export function resolveZhirunCalendar(time: CanonicalTimeContext) {
  const offsetMs = time.trueSolarAudit.effectiveSolarOffsetFromUtcSeconds * 1000;
  const civilDay = Math.floor((time.utcEpochMs + offsetMs) / 86400000);
  const pillarAdvance = time.ziEvaluation.dayPillarDateOffsetDays;
  const day = civilDay + pillarAdvance;
  const year = time.effectiveSolarDate.year;
  const termDay = (y: number, term: SolarTermCode) => solarTermDay(time, y, term);
  const solstices = [
    { solstice: 'dongzhi' as const, day: termDay(year - 1, 'dongzhi') },
    { solstice: 'xiazhi' as const, day: termDay(year, 'xiazhi') },
    { solstice: 'dongzhi' as const, day: termDay(year, 'dongzhi') },
    { solstice: 'xiazhi' as const, day: termDay(year + 1, 'xiazhi') },
  ].map((s) => {
    const index = mod(time.pillars.day.ganzhiIndex + s.day - day, 60);
    const advance = index % 15;
    const startDay = s.day - advance + (advance >= 9 ? 15 : 0);
    return { ...s, startDay, alignmentDays: startDay - s.day };
  });
  const index = solstices.findIndex(
    (s, i) => day >= s.startDay && day < (solstices[i + 1]?.startDay ?? -Infinity),
  );
  const start = required(solstices[index]);
  const end = required(solstices[index + 1]);
  const resolved = resolveZhirunHalfYear(day, {
    startDay: start.startDay,
    endDay: end.startDay,
    solstice: start.solstice,
  });
  const actual = required(
    [year - 1, year, year + 1]
      .map((y) => termDay(y, resolved.term))
      .sort((a, b) => Math.abs(a - day) - Math.abs(b - day))[0],
  );
  const alignment = resolved.upperYuanStartDay - actual;
  return {
    ...resolved,
    method: 'zhirun' as const,
    dun: start.solstice === 'dongzhi' ? ('yang' as const) : ('yin' as const),
    alignment: alignment === 0 ? 'zhengshou' : alignment < 0 ? 'chaoshen' : 'jieqi',
    alignmentDays: alignment,
    intercalationThresholdDays: 9,
    dayBoundary: 'L0_day_pillar',
    sourceSection: 'qimen_tongzong.1.chaoshen_jieqi_zhirun',
  };
}
function solarTermDay(time: CanonicalTimeContext, year: number, term: SolarTermCode) {
  const utc = findSolarTermInYearUtcMs(year, term);
  const offset = time.policy.useTrueSolarTime
    ? time.observer.longitudeDeg * 240 + computeEquationOfTimeSeconds(utc)
    : time.trueSolarAudit.effectiveSolarOffsetFromUtcSeconds;
  return Math.floor((utc + offset * 1000) / 86400000);
}

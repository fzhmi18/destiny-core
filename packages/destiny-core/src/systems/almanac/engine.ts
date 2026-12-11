import { required } from '../../primitives/checked.js';
import { SolarDay, SixtyCycleDay, SixtyCycle, SolarTime } from 'tyme4ts';
import type { CanonicalTimeContext } from '../../kernel/index.js';
import { mod } from '../liuyao/engine.js';
/** Tyme is an adapter, not an assertion that every modern taboo has been collated to Xieji. */
export function evaluateAlmanac(time: CanonicalTimeContext) {
  const d = time.effectiveSolarDate;
  const civilCalendar = SixtyCycleDay.fromSolarDay(SolarDay.fromYmd(d.year, d.month, d.day));
  const calendarDayShift =
    mod(time.pillars.day.ganzhiIndex - civilCalendar.getSixtyCycle().getIndex() + 30, 60) - 30;
  const calendar = civilCalendar.next(calendarDayShift);
  const adapterDate = calendar.getSolarDay();
  const sc = SixtyCycle.fromIndex(time.pillars.day.ganzhiIndex),
    stem = sc.getHeavenStem(),
    branch = sc.getEarthBranch();
  const duty = mod(time.pillars.day.branchIndex - time.pillars.month.branchIndex, 12);
  const base = required([8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6][time.pillars.month.branchIndex]);
  const deity = mod(time.pillars.day.branchIndex - base, 12);
  const ecliptic = [0, 1, 4, 5, 7, 10].includes(deity);
  const fetus = calendar.getFetusDay();
  const hours = Array.from({ length: 12 }, (_, b) => {
    const hour = SolarTime.fromYmdHms(
      adapterDate.getYear(),
      adapterDate.getMonth(),
      adapterDate.getDay(),
      b === 0 ? 0 : 2 * b,
      0,
      0,
    ).getSixtyCycleHour();
    const hourDeity = mod(
      b - required([8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6][time.pillars.day.branchIndex]),
      12,
    );
    return {
      branch: b,
      ganzhi: hour.getSixtyCycle().getIndex(),
      deity: hourDeity,
      auspicious: [0, 1, 4, 5, 7, 10].includes(hourDeity),
      recommended: hour.getRecommends().map((t) => t.getIndex()),
      avoided: hour.getAvoids().map((t) => t.getIndex()),
    };
  });
  return {
    date: { year: d.year, month: d.month, day: d.day },
    calendarDayShift,
    calendarDayGanzhi: calendar.getSixtyCycle().getIndex(),
    dayGanzhi: time.pillars.day.ganzhiIndex,
    monthBranch: time.pillars.month.branchIndex,
    duty,
    deity,
    ecliptic,
    mansion: calendar.getTwentyEightStar().getIndex(),
    pengzu: [time.pillars.day.stemIndex, time.pillars.day.branchIndex],
    fetus: {
      stem: fetus.getFetusHeavenStem().getIndex(),
      branch: fetus.getFetusEarthBranch().getIndex(),
      side: fetus.getSide(),
      direction: fetus.getDirection().getIndex(),
    },
    clashBranch: branch.getOpposite().getIndex(),
    shaDirection: branch.getOminous().getIndex(),
    directions: {
      joy: stem.getJoyDirection().getIndex(),
      wealth: stem.getWealthDirection().getIndex(),
      fortune: stem.getMascotDirection().getIndex(),
    },
    recommended: calendar.getRecommends().map((t) => t.getIndex()),
    avoided: calendar.getAvoids().map((t) => t.getIndex()),
    hours,
    adapter: 'tyme4ts',
    dateBasis: 'effective_solar_date',
    tabooStatus: 'adapter_not_edition_collated',
  };
}

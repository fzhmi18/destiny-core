import { DestinyValidationError } from 'destiny-core/types';
import { getNayinForGanzhi } from 'destiny-core/primitives';
import { at, integer, mod } from './math.js';
import {
  TAIXUAN_STEMS,
  TAIXUAN_BRANCHES,
  POSTERIOR_ELEMENT_NUMBERS,
  TRANSFORM_STARTS,
  TRANSFORM_YEARS,
} from './registries/life.registry.js';

function contribution(ganzhi: number) {
  const element = getNayinForGanzhi(ganzhi).wuxing;
  const stem = at(TAIXUAN_STEMS, ganzhi % 10),
    branch = at(TAIXUAN_BRANCHES, ganzhi % 12);
  const nayin = POSTERIOR_ELEMENT_NUMBERS[element];
  return { ganzhi, stem, branch, nayin, nayinElement: element, total: stem + branch + nayin };
}
export function buildClassicalIntervals(
  origin: number,
  firstYears: number,
  stepYears: number,
  direction: number,
) {
  return Array.from({ length: 12 }, (_, i) => ({
    branch: mod(origin + i * direction, 12),
    firstNominalAge: i === 0 ? 1 : firstYears + (i - 1) * stepYears + 1,
    lastNominalAge: i === 0 ? firstYears : firstYears + i * stepYears,
    agePolicy: 'classical_nominal_inclusive',
  }));
}
/** General 698 rule; its internally contradictory Xinwei example is separately retained as a witness. */
export function computeBailiu(dayGanzhi: number, hourGanzhi: number, gender: 'male' | 'female') {
  integer(dayGanzhi, 0, 59);
  integer(hourGanzhi, 0, 59);
  if (gender !== 'male' && gender !== 'female')
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Classical direction requires gender.',
    );
  const day = contribution(dayGanzhi),
    hour = contribution(hourGanzhi);
  const total = day.total + hour.total + 55;
  const remainder = mod(total - 1, 60) + 1;
  const receivingGanzhi = mod(dayGanzhi - remainder, 60);
  const transform = receivingGanzhi % 5;
  const origin = at(TRANSFORM_STARTS, transform),
    firstYears = at(TRANSFORM_YEARS, transform);
  const direction = gender === 'male' ? 1 : -1;
  return {
    sourceSection: 'jicheng.698.bailiu_general_rule',
    policy: 'explicit_general_rule_not_contradictory_example',
    ledger: { day, hour, heavenEarthNumber: 55 },
    total,
    remainder,
    receivingGanzhi,
    origin,
    firstYears,
    major: buildClassicalIntervals(origin, firstYears, 10, direction),
    minor: buildClassicalIntervals(origin, 1, 1, -direction),
    sourceDisagreements: [
      '698.printed_xinwei_nayin_15_vs_general_earth_10',
      '698.printed_ren_transform_water_vs_general_wood',
      '698.printed_three_year_steps_vs_general_ten_year_steps',
    ],
  };
}

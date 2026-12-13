import { DestinyValidationError } from 'destiny-core/types';
import { taiyiPalaceRingIndex } from './chart.js';
import type { TaiyiDun } from './chart.js';
import type { TaiyiThreeCounts } from './counts.js';
import { at, integer, mod } from './math.js';
import {
  TAIYI_DOORS,
  TAIYI_PALACE_RING,
  HOURLY_DUTY_DOORS,
} from './registries/foundation.registry.js';

export function arrangeTaiyiDoorPlate(anchor: number, duty: string) {
  if (anchor === 5)
    return { anchor, available: false, reason: 'central_palace_has_no_direction', placements: [] };
  const dutyIndex = TAIYI_DOORS.findIndex((d) => d === duty);
  if (dutyIndex < 0)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown Taiyi duty door.');
  const start = taiyiPalaceRingIndex(anchor) / 2;
  return {
    anchor,
    available: true,
    reason: null,
    placements: TAIYI_PALACE_RING.map((palace, i) => ({
      palace,
      door: at(TAIYI_DOORS, mod(dutyIndex + i - start, 8)),
    })),
  };
}
export function arrangeTaiyiDoorPlates(anchor: number, duty: string, counts: TaiyiThreeCounts) {
  return {
    taiyi: arrangeTaiyiDoorPlate(anchor, duty),
    host: counts.host ? arrangeTaiyiDoorPlate(counts.host.general, duty) : null,
    guest: counts.guest ? arrangeTaiyiDoorPlate(counts.guest.general, duty) : null,
    fixed: counts.fixed ? arrangeTaiyiDoorPlate(counts.fixed.general, duty) : null,
  };
}
/** Jinjing v1 120-hour / four-duty-door rule, explicitly using L0 accumulated hours as modern 時實. */
export function buildTaiyiHourlyDoors(
  hours: number,
  dun: TaiyiDun,
  anchor: number,
  counts: TaiyiThreeCounts,
) {
  integer(hours, 1, Number.MAX_SAFE_INTEGER);
  const residue = mod(hours - 1, 120) + 1;
  const duty = at(HOURLY_DUTY_DOORS[dun], Math.floor((residue - 1) / 30));
  return {
    scope: 'hourly',
    sourceSection: 'jinjing.1.eight_doors_and_solstice_entry',
    counterBasis: 'explicit_L0_accumulated_hours_replaces_ancient_mean_calendar_shishi',
    sourceCalibration: 'modern_calendar_adaptation',
    residue,
    duty,
    hoursInDuty: mod(hours - 1, 30) + 1,
    formula: 'four duty doors[floor(((L0 hours - 1) mod 120) / 30)]',
    plates: arrangeTaiyiDoorPlates(anchor, duty, counts),
  };
}

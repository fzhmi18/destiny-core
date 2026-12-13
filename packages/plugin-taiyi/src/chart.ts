import { DestinyValidationError } from 'destiny-core/types';
import { SIXTEEN_DEITY_RING } from 'destiny-core/primitives';
import { at, integer, mod } from './math.js';
import {
  BRANCH_RING,
  TAIYI_DEITY_CODES,
  TAIYI_PALACE_RING,
  TAIYI_YANG_TRAVEL,
  TAIYI_YIN_TRAVEL,
  WENCHANG_YANG,
  WENCHANG_YIN,
} from './registries/foundation.registry.js';

export type TaiyiDun = 'yang' | 'yin';
export function taiyiPalaceRingIndex(palace: number): number {
  integer(palace, 1, 9);
  const index = TAIYI_PALACE_RING.findIndex((p) => p === palace);
  if (index < 0)
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Central palace has no ring coordinate.',
    );
  return index * 2;
}
export function taiyiSlotPalace(ringIndex: number): number | null {
  integer(ringIndex, 0, 15);
  return ringIndex % 2 === 0 ? at(TAIYI_PALACE_RING, ringIndex / 2) : null;
}
/** Retains L1 coordinates; corrects school-specific deity labels locally, without mutating L1. */
export function buildTaiyiTopology() {
  return SIXTEEN_DEITY_RING.map((slot) => ({
    ...slot,
    l1DeityCode: slot.deityCode,
    deityCode: at(TAIYI_DEITY_CODES, slot.ringIndex),
    palace: taiyiSlotPalace(slot.ringIndex),
    sectorPalace: at(TAIYI_PALACE_RING, Math.floor(slot.ringIndex / 2)),
    schematicAngleDeg: slot.ringIndex * 22.5,
    coordinateFrame: 'schematic_equal_spacing_not_geographic_azimuth',
    interstitial: slot.ringIndex % 2 === 1,
  }));
}
export function buildTaiyiLayout(
  bureau: number,
  dun: TaiyiDun,
  middlePalacePolicy: 'skip_five' | 'include_five' = 'skip_five',
  activeBranch = mod(bureau - 1, 12),
) {
  integer(bureau, 1, 72);
  integer(activeBranch, 0, 11);
  if (dun !== 'yang' && dun !== 'yin')
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown dun.');
  const travel = dun === 'yang' ? TAIYI_YANG_TRAVEL : TAIYI_YIN_TRAVEL;
  const variant = dun === 'yang' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [9, 8, 7, 6, 5, 4, 3, 2, 1];
  const cycle = middlePalacePolicy === 'skip_five' ? travel : variant;
  const taiyiPalace = at(cycle, Math.floor((bureau - 1) / 3) % cycle.length);
  const wenchang = at(dun === 'yang' ? WENCHANG_YANG : WENCHANG_YIN, mod(bureau - 1, 18));
  const jishenBranch = mod((dun === 'yang' ? 2 : 8) - (bureau - 1), 12);
  const heshiBranch = mod(1 - activeBranch, 12);
  const shiji = mod(wenchang + 2 - at(BRANCH_RING, jishenBranch), 16);
  const dingmu = mod(wenchang + at(BRANCH_RING, activeBranch) - at(BRANCH_RING, heshiBranch), 16);
  return {
    bureau,
    dun,
    taiyiPalace,
    wenchang,
    shiji,
    dingmu,
    activeBranch,
    jishen: at(BRANCH_RING, jishenBranch),
    heshi: at(BRANCH_RING, heshiBranch),
    jishenBranch,
    heshiBranch,
    middlePalacePolicy,
    treatment: at(['heaven', 'earth', 'human'], mod(bureau - 1, 3)),
  };
}
export type TaiyiLayout = ReturnType<typeof buildTaiyiLayout>;

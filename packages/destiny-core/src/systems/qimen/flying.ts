import { required } from '../../primitives/checked.js';
import { mod } from '../liuyao/engine.js';
import { STAR_HOME, GATE_HOME, SPIRITS, INSTRUMENTS } from './foundation.registry.js';
import type { QimenPalace } from './engine.js';

/** User-authorized project convention: numbered Lo Shu, nine stars,
 * eight gates skipping center, eight spirits yang forward/yin reverse.
 * This is not attributed as a complete recovered Tao edition.
 */
export function flyingPlates(
  earth: readonly number[],
  chiefHome: number,
  chiefTarget: number,
  gateTarget: number,
  hourStem: number,
  sign: number,
  lodge: number,
): QimenPalace[] {
  const palaces: QimenPalace[] = Array.from({ length: 9 }, (_, i) => ({
    palace: i + 1,
    earthStems: [required(earth[i + 1])],
    heavenStems: [],
    stars: [],
    gates: [],
    spirits: [],
    hiddenStems: [],
    flags: [],
  }));
  const at = (p: number) => required(palaces[p - 1]);
  const flight = (p: number, shift: number) => mod(p - 1 + shift, 9) + 1;
  const starShift = mod(chiefTarget - chiefHome, 9);
  for (let home = 1; home <= 9; home++) {
    at(flight(home, starShift)).stars.push(required(STAR_HOME[home]));
    at(flight(home, starShift)).heavenStems.push(required(earth[home]));
  }
  const gateHomes = [1, 2, 3, 4, 6, 7, 8, 9];
  const gateOrigin = chiefHome === 5 ? lodge : chiefHome;
  const gateEnd = gateTarget === 5 ? lodge : gateTarget;
  const shift = mod(gateHomes.indexOf(gateEnd) - gateHomes.indexOf(gateOrigin), 8);
  gateHomes.forEach((home, i) =>
    at(required(gateHomes[mod(i + shift, 8)])).gates.push(required(GATE_HOME[home])),
  );
  // Chief spirit follows the duty star, including center; one station remains empty.
  SPIRITS.forEach((spirit, i) => at(flight(chiefTarget, sign * i)).spirits.push(spirit));
  const instrumentOrigin = INSTRUMENTS.indexOf(hourStem);
  INSTRUMENTS.forEach((_, i) =>
    at(flight(gateTarget, sign * i)).hiddenStems.push(
      required(INSTRUMENTS[mod(instrumentOrigin + i, 9)]),
    ),
  );
  return palaces;
}

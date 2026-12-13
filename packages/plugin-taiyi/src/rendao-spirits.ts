import { DestinyValidationError } from 'destiny-core/types';
import { buildTaiyiLayout } from './chart.js';
import { computeTaiyiCount } from './counts.js';
import { at, integer, mod } from './math.js';
import { BRANCH_RING } from './registries/foundation.registry.js';
import {
  RENDAO_SPIRIT_PATH,
  RENDAO_PALACE_BRANCH,
  RENDAO_HOST_CENTER,
  RENDAO_GUEST_CENTER,
} from './registries/life.registry.js';

function lodgeRing(ring: number): number {
  const found = BRANCH_RING.findIndex((i) => i === ring);
  return found < 0 ? lodgeRing(mod(ring + 1, 16)) : found;
}
function palaceBranch(palace: number) {
  const branch = RENDAO_PALACE_BRANCH[palace];
  if (branch === undefined)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'No natal branch lodging for palace.');
  return branch;
}
function generals(total: number, host: boolean) {
  if (total % 10 === 5) {
    const general = (host ? RENDAO_HOST_CENTER : RENDAO_GUEST_CENTER)[total];
    if (general === undefined)
      throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Unknown central count.');
    return { general, deputy: mod(general + 6, 12) };
  }
  const number = total % 10 || Math.floor(total / 10);
  const deputyTotal = number * 3;
  return {
    general: palaceBranch(number),
    deputy: palaceBranch(deputyTotal % 10 || Math.floor(deputyTotal / 10)),
  };
}
/** Explicit Arts 697 Feifu rule: 36-count residue, three counts per station, starting Chen. */
export function arrangeRendaoFeifu(heavenCount: number) {
  integer(heavenCount, 1, 720);
  const pathIndex = RENDAO_SPIRIT_PATH.indexOf(4);
  const residue = mod(heavenCount - 1, 36) + 1;
  return {
    branch: at(RENDAO_SPIRIT_PATH, mod(pathIndex + Math.floor((residue - 1) / 3), 12)),
    residue,
    yearInStation: mod(residue - 1, 3) + 1,
    sourceSection: 'jicheng.697.tui_feifu',
    formula: 'Chen-start twelve-station path[floor(((heaven - 1) mod 36) / 3)]',
  };
}
export function arrangeRendaoSpirits(heavenCount: number) {
  integer(heavenCount, 1, 720);
  const earthCount = mod(heavenCount - 1, 72) + 1;
  const humanCount = mod(heavenCount - 1, 12) + 1;
  const layout = buildTaiyiLayout(earthCount, 'yang');
  const host = computeTaiyiCount(layout.wenchang, layout.taiyiPalace).total;
  const guest = computeTaiyiCount(layout.shiji, layout.taiyiPalace).total;
  const h = generals(host, true),
    g = generals(guest, false);
  const spirit = (start: number) =>
    at(
      RENDAO_SPIRIT_PATH,
      mod(RENDAO_SPIRIT_PATH.findIndex((b) => b === start) + Math.floor((heavenCount - 1) / 3), 12),
    );
  const feifu = arrangeRendaoFeifu(heavenCount);
  return {
    heavenCount,
    earthCount,
    humanCount,
    layout,
    counts: { host, guest },
    feifu,
    placements: {
      wufu: mod(11 + Math.floor((heavenCount - 1) / 19), 12),
      junji: mod(10 + Math.floor((heavenCount - 1) / 30), 12),
      chenji: mod(10 + Math.floor((earthCount - 1) / 3), 12),
      minji: mod(10 + humanCount - 1, 12),
      xiaoyou: palaceBranch(layout.taiyiPalace),
      wenchang: lodgeRing(layout.wenchang),
      jishen: layout.jishenBranch,
      shiji: lodgeRing(layout.shiji),
      hostGeneral: h.general,
      hostDeputy: h.deputy,
      guestGeneral: g.general,
      guestDeputy: g.deputy,
      sishen: spirit(11),
      tianyi: spirit(9),
      diyi: spirit(5),
      feifu: feifu.branch,
    },
  };
}

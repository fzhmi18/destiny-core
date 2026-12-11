import { required } from '../../primitives/checked.js';
import type { CanonicalTimeContext, SolarTermCode } from '../../kernel/index.js';
import {
  getStemMeta,
  getWuxingInteraction,
  getXunkongBranches,
  type Wuxing,
} from '../../primitives/index.js';
import { mod, requireInteger } from '../liuyao/engine.js';
export interface QimenRuleProfile {
  readonly bureauMethod: 'chaibu' | 'zhirun' | 'maoshan';
  readonly plateMethod: 'zhuanpan' | 'feipan';
  readonly centerLodge: 'kun2' | 'kun2_gen8';
}
export const DEFAULT_QIMEN_PROFILE: QimenRuleProfile = {
  bureauMethod: 'chaibu',
  plateMethod: 'zhuanpan',
  centerLodge: 'kun2',
};
export const QIMEN_BUREAUS: Record<SolarTermCode, readonly [number, number, number]> = {
  dongzhi: [1, 7, 4],
  xiaohan: [2, 8, 5],
  dahan: [3, 9, 6],
  lichun: [8, 5, 2],
  yushui: [9, 6, 3],
  jingzhe: [1, 7, 4],
  chunfen: [3, 9, 6],
  qingming: [4, 1, 7],
  guyu: [5, 2, 8],
  lixia: [4, 1, 7],
  xiaoman: [5, 2, 8],
  mangzhong: [6, 3, 9],
  xiazhi: [9, 3, 6],
  xiaoshu: [8, 2, 5],
  dashu: [7, 1, 4],
  liqiu: [2, 5, 8],
  chushu: [1, 4, 7],
  bailu: [9, 3, 6],
  qiufen: [7, 1, 4],
  hanlu: [6, 9, 3],
  shuangjiang: [5, 8, 2],
  lidong: [6, 9, 3],
  xiaoxue: [5, 8, 2],
  daxue: [4, 7, 1],
};
export const QIMEN_STEM_MATRIX = Array.from({ length: 100 }, (_, i) => {
  const heaven = Math.floor(i / 10),
    earth = i % 10;
  return {
    key: `${heaven}_${earth}`,
    heaven,
    earth,
    relationship: getWuxingInteraction(getStemMeta(heaven).wuxing, getStemMeta(earth).wuxing),
    sameStem: heaven === earth,
    stemCombine: mod(heaven - earth, 10) === 5,
    clauseKey: `qimen:stem.${heaven}_${earth}` as const,
    classicalStatus:
      heaven === 0 || earth === 0 ? 'requires_xun_instrument' : 'pending_edition_collation',
  };
});
const RING = [1, 8, 3, 4, 9, 2, 7, 6];
const INSTRUMENTS = [4, 5, 6, 7, 8, 9, 3, 2, 1];
const PALACE_ELEMENT: Record<number, Wuxing> = {
  1: 'water',
  2: 'earth',
  3: 'wood',
  4: 'wood',
  5: 'earth',
  6: 'metal',
  7: 'metal',
  8: 'earth',
  9: 'fire',
};
const STAR_HOME: Record<number, string> = {
  1: 'peng',
  2: 'rui',
  3: 'chong',
  4: 'fu',
  5: 'qin',
  6: 'xin',
  7: 'zhu',
  8: 'ren',
  9: 'ying',
};
const GATE_HOME: Record<number, string> = {
  1: 'rest',
  2: 'death',
  3: 'injury',
  4: 'concealment',
  6: 'open',
  7: 'alarm',
  8: 'life',
  9: 'scenery',
};
const SPIRITS = ['chief', 'snake', 'yin', 'harmony', 'tiger', 'tortoise', 'earth', 'heaven'];
const PALACE_BRANCHES: Record<number, readonly number[]> = {
  1: [0],
  2: [7, 8],
  3: [3],
  4: [4, 5],
  5: [],
  6: [10, 11],
  7: [9],
  8: [1, 2],
  9: [6],
};
const STEM_GRAVE = [7, 10, 10, 1, 10, 1, 1, 4, 4, 7];
const PUNISHMENT: Record<number, number> = { 4: 3, 5: 2, 6: 8, 7: 9, 8: 4, 9: 4 };
export interface QimenPalace {
  palace: number;
  earthStems: number[];
  heavenStems: number[];
  stars: string[];
  gates: string[];
  spirits: string[];
  hiddenStems: number[];
  flags: string[];
}
export function evaluateQimen(time: CanonicalTimeContext, options: Partial<QimenRuleProfile> = {}) {
  const profile = { ...DEFAULT_QIMEN_PROFILE, ...options };
  validateProfile(profile);
  const hour = time.pillars.hour;
  if (!hour) throw new RangeError('Qimen requires a known hour.');
  const term = time.solarTerms.currentTerm;
  const dun = term.code === 'dongzhi' || term.termIndex < 11 ? 'yang' : 'yin',
    sign = dun === 'yang' ? 1 : -1;
  const yuan = resolveYuan(time, profile);
  requireInteger(yuan, 0, 2);
  const bureau = required(QIMEN_BUREAUS[term.code][yuan]);
  const lodge = profile.centerLodge === 'kun2' || dun === 'yin' ? 2 : 8;
  const outer = (p: number) => (p === 5 ? lodge : p);
  const earth = Array<number>(10).fill(-1);
  INSTRUMENTS.forEach((stem, i) => {
    earth[mod(bureau - 1 + sign * i, 9) + 1] = stem;
  });
  const xun = Math.floor(hour.ganzhiIndex / 10),
    xunInstrument = required([4, 5, 6, 7, 8, 9][xun]);
  const chiefHome = earth.indexOf(xunInstrument),
    chiefPalace = outer(chiefHome);
  const hourStem = hour.stemIndex === 0 ? xunInstrument : hour.stemIndex;
  const chiefTarget = outer(earth.indexOf(hourStem));
  const starShift = mod(RING.indexOf(chiefTarget) - RING.indexOf(chiefPalace), 8);
  const gateTarget = outer(mod(chiefHome - 1 + sign * (hour.ganzhiIndex % 10), 9) + 1);
  const gateShift = mod(RING.indexOf(gateTarget) - RING.indexOf(chiefPalace), 8);
  const palaces = rotatingPlates(
    earth,
    starShift,
    gateShift,
    chiefTarget,
    gateTarget,
    hourStem,
    sign,
    lodge,
  );
  const voids = getXunkongBranches(hour.ganzhiIndex);
  const horse = required([2, 11, 8, 5][hour.branchIndex % 4]);
  const fuyin = starShift === 0,
    fanyin = starShift === 4;
  applyPalaceFlags(palaces, voids, horse);
  const { fiveNotMeet, host, guest } = subjectPositions(time, xunInstrument, hourStem, palaces);
  const palaceNetwork = network(palaces);
  return {
    profile,
    term: term.code,
    dun,
    yuan,
    bureau,
    xun,
    xunInstrument,
    chiefStar: required(STAR_HOME[chiefPalace]),
    chiefGate: required(GATE_HOME[chiefPalace]),
    chiefTarget,
    gateTarget,
    palaces,
    voids,
    horse,
    fuyin,
    fanyin,
    fiveNotMeet,
    host,
    guest,
    palaceNetwork,
    stemDecisions: palaces.flatMap((p) =>
      p.heavenStems.flatMap((h) =>
        p.earthStems.map((e) => ({ palace: p.palace, ...required(QIMEN_STEM_MATRIX[h * 10 + e]) })),
      ),
    ),
    directions: directionHints(palaces),
    limitations: ['stem_classical_collation_incomplete'],
  };
}

function validateProfile(profile: QimenRuleProfile) {
  if (
    !['chaibu', 'zhirun', 'maoshan'].includes(profile.bureauMethod) ||
    !['zhuanpan', 'feipan'].includes(profile.plateMethod) ||
    !['kun2', 'kun2_gen8'].includes(profile.centerLodge)
  )
    throw new RangeError('Invalid Qimen profile.');
  if (profile.bureauMethod === 'zhirun')
    throw new RangeError('zhirun requires an edition-qualified intercalation calendar.');
  if (profile.plateMethod === 'feipan')
    throw new RangeError('feipan requires an edition-qualified nine-gate/spirit profile.');
}

function applyPalaceFlags(palaces: QimenPalace[], voids: readonly number[], horse: number) {
  for (const p of palaces) {
    const elem = required(PALACE_ELEMENT[p.palace]);
    if (required(PALACE_BRANCHES[p.palace]).some((b) => voids.includes(b))) p.flags.push('void');
    if (required(PALACE_BRANCHES[p.palace]).includes(horse)) p.flags.push('horse');
    for (const stem of p.heavenStems) {
      if (required(PALACE_BRANCHES[p.palace]).includes(required(STEM_GRAVE[stem])))
        p.flags.push(`grave:${stem}`);
      if (PUNISHMENT[stem] === p.palace) p.flags.push(`instrument_punishment:${stem}`);
    }
    for (const gate of p.gates) {
      const home = Number(Object.keys(GATE_HOME).find((k) => GATE_HOME[Number(k)] === gate));
      if (getWuxingInteraction(required(PALACE_ELEMENT[home]), elem) === 'controls')
        p.flags.push('gate_pressure');
    }
  }
}

function resolveYuan(time: CanonicalTimeContext, profile: QimenRuleProfile) {
  const futou = mod(time.pillars.day.ganzhiIndex - mod(time.pillars.day.stemIndex, 5), 60) % 12;
  const yuan =
    profile.bureauMethod === 'maoshan'
      ? Math.min(
          2,
          Math.floor((time.utcEpochMs - time.solarTerms.currentTermStartUtcMs) / 432000000),
        )
      : [0, 3, 6, 9].includes(futou)
        ? 0
        : [2, 5, 8, 11].includes(futou)
          ? 1
          : 2;
  return yuan;
}

function rotatingPlates(
  earth: readonly number[],
  starShift: number,
  gateShift: number,
  chiefTarget: number,
  gateTarget: number,
  hourStem: number,
  sign: number,
  lodge: number,
) {
  const outer = (p: number) => (p === 5 ? lodge : p);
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
  const rotate = (p: number, shift: number) =>
    required(RING[mod(RING.indexOf(outer(p)) + shift, 8)]);
  for (let p = 1; p <= 9; p++) {
    const target = at(rotate(p, starShift));
    target.stars.push(required(STAR_HOME[p]));
    target.heavenStems.push(required(earth[p]));
    if (p !== 5) at(rotate(p, gateShift)).gates.push(required(GATE_HOME[p]));
  }
  for (let i = 0; i < 8; i++)
    at(required(RING[mod(RING.indexOf(chiefTarget) + sign * i, 8)])).spirits.push(
      required(SPIRITS[i]),
    );
  // Hidden stems start with the effective hour stem at the duty-gate palace, then follow the earth sequence.
  const start = INSTRUMENTS.indexOf(hourStem);
  INSTRUMENTS.forEach((_, i) =>
    at(mod(gateTarget - 1 + sign * i, 9) + 1).hiddenStems.push(
      required(INSTRUMENTS[mod(start + i, 9)]),
    ),
  );
  return palaces;
}

function network(palaces: readonly QimenPalace[]) {
  const palaceNetwork = palaces.flatMap((s) =>
    palaces
      .filter((t) => t.palace !== s.palace)
      .map((t) => ({
        source: s.palace,
        target: t.palace,
        relationship: getWuxingInteraction(
          required(PALACE_ELEMENT[s.palace]),
          required(PALACE_ELEMENT[t.palace]),
        ),
      })),
  );
  return palaceNetwork;
}

function subjectPositions(
  time: CanonicalTimeContext,
  xunInstrument: number,
  hourStem: number,
  palaces: readonly QimenPalace[],
) {
  const hour = required(time.pillars.hour);
  const dayElement = getStemMeta(time.pillars.day.stemIndex).wuxing;
  const fiveNotMeet =
    getWuxingInteraction(getStemMeta(hour.stemIndex).wuxing, dayElement) === 'controls' &&
    hour.stemIndex % 2 === time.pillars.day.stemIndex % 2;
  const dayEffective =
    time.pillars.day.stemIndex === 0 ? xunInstrument : time.pillars.day.stemIndex;
  const host = palaces.filter((p) => p.heavenStems.includes(dayEffective)).map((p) => p.palace);
  const guest = palaces.filter((p) => p.heavenStems.includes(hourStem)).map((p) => p.palace);
  return { fiveNotMeet, host, guest };
}

function directionHints(palaces: readonly QimenPalace[]) {
  return palaces
    .filter((p) => p.palace !== 5)
    .map((p) => ({
      palace: p.palace,
      favorableGate: p.gates.some((g) => ['open', 'rest', 'life'].includes(g)),
      blockers: p.flags,
      responseBranches: required(PALACE_BRANCHES[p.palace]),
      confidence: 'heuristic' as const,
    }));
}

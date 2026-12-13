import { DestinyValidationError } from '../../types/errors.js';
import {
  QIMEN_BUREAUS,
  RING,
  INSTRUMENTS,
  PALACE_ELEMENT,
  STAR_HOME,
  GATE_HOME,
  SPIRITS,
  PALACE_BRANCHES,
  STEM_GRAVE,
  PUNISHMENT,
} from './foundation.registry.js';
import { QIMEN_STEM_MATRIX, resolveQimenStemPair } from './stems.js';
export { QIMEN_BUREAUS, QIMEN_STEM_MATRIX };
import { resolveZhirunCalendar } from './calendar.js';
import { flyingPlates } from './flying.js';
import { required } from '../../primitives/checked.js';
import type { CanonicalTimeContext } from '../../kernel/index.js';
import { getStemMeta, getWuxingInteraction, getXunkongBranches } from '../../primitives/index.js';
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
  if (!hour) throw new DestinyValidationError('ERR_UNKNOWN_HOUR', 'Qimen requires a known hour.');
  const { calendar, bureauTerm, dun, sign, yuan, bureau } = resolveBureau(time, profile);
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
  const { chiefTarget, gateTarget, palaces, starShift } = buildPlates(
    profile,
    earth,
    chiefHome,
    chiefPalace,
    hourStem,
    hour.ganzhiIndex,
    sign,
    lodge,
  );
  const voids = getXunkongBranches(hour.ganzhiIndex);
  const horse = required([2, 11, 8, 5][hour.branchIndex % 4]);
  const { fuyin, fanyin } = platePatterns(palaces, profile.plateMethod, starShift);
  applyPalaceFlags(palaces, voids, horse);
  const { fiveNotMeet, host, guest } = subjectPositions(time, xunInstrument, hourStem, palaces);
  const palaceNetwork = network(palaces);
  return {
    profile,
    term: bureauTerm,
    astronomicalTerm: time.solarTerms.currentTerm.code,
    calendar,
    ...plateMetadata(profile),
    dun,
    yuan,
    bureau,
    xun,
    xunInstrument,
    chiefStar: required(STAR_HOME[profile.plateMethod === 'feipan' ? chiefHome : chiefPalace]),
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
        p.earthStems.map((e) => ({
          palace: p.palace,
          ...resolveQimenStemPair(h, e, xunInstrument),
        })),
      ),
    ),
    directions: directionHints(palaces),
  };
}

function validateProfile(profile: QimenRuleProfile) {
  if (
    !['chaibu', 'zhirun', 'maoshan'].includes(profile.bureauMethod) ||
    !['zhuanpan', 'feipan'].includes(profile.plateMethod) ||
    !['kun2', 'kun2_gen8'].includes(profile.centerLodge)
  )
    throw new DestinyValidationError('ERR_INVALID_PROFILE', 'Invalid Qimen profile.');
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

function resolveBureau(time: CanonicalTimeContext, profile: QimenRuleProfile) {
  const calendar = profile.bureauMethod === 'zhirun' ? resolveZhirunCalendar(time) : null;
  const term = time.solarTerms.currentTerm;
  const bureauTerm = calendar?.term ?? term.code;
  const dun = calendar?.dun ?? (term.code === 'dongzhi' || term.termIndex < 11 ? 'yang' : 'yin'),
    sign = dun === 'yang' ? 1 : -1;
  const yuan = calendar?.yuan ?? resolveYuan(time, profile);
  requireInteger(yuan, 0, 2);
  const bureau = required(QIMEN_BUREAUS[bureauTerm][yuan]);
  return { calendar, bureauTerm, dun, sign, yuan, bureau };
}

function buildPlates(
  profile: QimenRuleProfile,
  earth: readonly number[],
  chiefHome: number,
  chiefPalace: number,
  hourStem: number,
  hourIndex: number,
  sign: number,
  lodge: number,
) {
  const outer = (p: number) => (p === 5 ? lodge : p);
  const chiefTarget =
    profile.plateMethod === 'feipan' ? earth.indexOf(hourStem) : outer(earth.indexOf(hourStem));
  const starShift = mod(RING.indexOf(chiefTarget) - RING.indexOf(chiefPalace), 8);
  const gateTarget = outer(mod(chiefHome - 1 + sign * (hourIndex % 10), 9) + 1);
  const gateShift = mod(RING.indexOf(gateTarget) - RING.indexOf(chiefPalace), 8);
  const palaces =
    profile.plateMethod === 'feipan'
      ? flyingPlates(earth, chiefHome, chiefTarget, gateTarget, hourStem, sign, lodge)
      : rotatingPlates(earth, starShift, gateShift, chiefTarget, gateTarget, hourStem, sign, lodge);
  return { chiefTarget, gateTarget, palaces, starShift };
}

function plateMetadata(profile: QimenRuleProfile) {
  const flying = profile.plateMethod === 'feipan';
  return {
    plateConvention: flying ? 'project_luoshu_skip_center_gates_v1' : 'rotating_lodged_center',
    limitations: [
      'classical_symbols_not_observed_outcomes',
      ...(flying ? ['project_flying_convention_not_complete_tao_edition'] : []),
    ],
  };
}

function platePatterns(
  palaces: readonly QimenPalace[],
  method: QimenRuleProfile['plateMethod'],
  shift: number,
) {
  if (method === 'zhuanpan') return { fuyin: shift === 0, fanyin: shift === 4 };
  return {
    fuyin: palaces.every((p) => p.stars.every((star) => star === STAR_HOME[p.palace])),
    fanyin: palaces.every((p) => p.stars.every((star) => star === STAR_HOME[10 - p.palace])),
  };
}

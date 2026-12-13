import type { CanonicalTimeContext } from '../../kernel/canonical-time.js';
import { findSolarTermInYearUtcMs } from '../../kernel/astronomy-solar.js';
import type { SolarTermCode } from '../../kernel/astronomy-solar.js';
import { pillarFromGanzhiIndex } from '../../kernel/pillar-math.js';
import {
  getBranchMeta,
  getStemMeta,
  getWuxingInteraction,
  WUXING_ORDER,
} from '../../primitives/wuxing-ganzhi.js';
import type { Wuxing } from '../../primitives/wuxing-ganzhi.js';
import { required } from '../../primitives/checked.js';
import {
  classicalMetadata,
  mod,
  requireClassicalTime,
  requireSupportedYear,
} from '../classical-context.js';

const YEAR_MOVEMENTS: readonly Wuxing[] = ['earth', 'metal', 'water', 'wood', 'fire'];
const TONES: Readonly<Record<Wuxing, string>> = {
  wood: 'jue',
  fire: 'zhi',
  earth: 'gong',
  metal: 'shang',
  water: 'yu',
};
const QI = [
  { code: 'jueyin', element: 'wood', climate: 'wind' },
  { code: 'shaoyin', element: 'fire', climate: 'sovereign_heat' },
  { code: 'taiyin', element: 'earth', climate: 'dampness' },
  { code: 'shaoyang', element: 'fire', climate: 'minister_fire' },
  { code: 'yangming', element: 'metal', climate: 'dryness' },
  { code: 'taiyang', element: 'water', climate: 'cold' },
] as const;
const MAIN_QI = [0, 1, 3, 2, 4, 5];
const TERM_BOUNDARIES: readonly SolarTermCode[] = [
  'dahan',
  'chunfen',
  'xiaoman',
  'dashu',
  'qiufen',
  'xiaoxue',
];
export interface WuyunLiuqiInput {
  readonly time: CanonicalTimeContext;
  /** Omit to select the Dahan year containing the canonical instant. */
  readonly year?: number;
}
function assimilation(
  stem: number,
  branch: number,
  movement: Wuxing,
  heaven: Wuxing,
  earth: Wuxing,
) {
  const tianfu = movement === heaven;
  const suihui =
    [0, 1, 3, 4, 6, 7, 9, 10].includes(branch) && movement === getBranchMeta(branch).wuxing;
  const groundMatch = movement === earth;
  return {
    tianfu,
    suihui,
    taiyiTianfu: tianfu && suihui,
    tongTianfu: stem % 2 === 0 && groundMatch,
    tongSuihui: stem % 2 === 1 && groundMatch,
    clauseKey: 'wuyun:assimilation' as const,
  };
}
function qiSteps(year: number, heavenIndex: number) {
  const boundaries = [
    ...TERM_BOUNDARIES.map((code) => ({ code, utcMs: findSolarTermInYearUtcMs(year, code) })),
    { code: 'dahan' as const, utcMs: findSolarTermInYearUtcMs(year + 1, 'dahan') },
  ];
  return Array.from({ length: 6 }, (_, index) => ({
    step: index + 1,
    host: required(QI[required(MAIN_QI[index])]),
    guest: required(QI[mod(heavenIndex - 2 + index, 6)]),
    start: required(boundaries[index]),
    end: required(boundaries[index + 1]),
    startUtcMs: required(boundaries[index]).utcMs,
    endUtcMs: required(boundaries[index + 1]).utcMs,
    clauseKey: `wuyun:qi.step.${index + 1}` as const,
  }));
}
function movementSteps(startUtcMs: number, endUtcMs: number, movement: Wuxing, excess: boolean) {
  const guestStart = WUXING_ORDER.indexOf(movement);
  return Array.from({ length: 5 }, (_, index) => {
    const host = required(WUXING_ORDER[index]),
      guest = required(WUXING_ORDER[(guestStart + index) % 5]);
    return {
      step: index + 1,
      host: { element: host, tone: TONES[host] },
      guest: { element: guest, tone: TONES[guest], excess: index % 2 === 0 ? excess : !excess },
      startUtcMs: startUtcMs + ((endUtcMs - startUtcMs) * index) / 5,
      endUtcMs: startUtcMs + ((endUtcMs - startUtcMs) * (index + 1)) / 5,
      clauseKey: `wuyun:movement.step.${index + 1}` as const,
    };
  });
}
export function evaluateWuyunLiuqi(input: WuyunLiuqiInput) {
  requireClassicalTime(input.time);
  requireSupportedYear(input.year ?? input.time.effectiveSolarDate.year);
  const civilYear = input.time.effectiveSolarDate.year;
  const year =
    input.year ??
    civilYear - (input.time.utcEpochMs < findSolarTermInYearUtcMs(civilYear, 'dahan') ? 1 : 0);
  const pillar = pillarFromGanzhiIndex(mod(year - 4, 60));
  const movement = required(YEAR_MOVEMENTS[pillar.stemIndex % 5]);
  const excess = pillar.stemIndex % 2 === 0;
  const heavenIndex = ((pillar.branchIndex % 6) + 1) % 6;
  const heaven = required(QI[heavenIndex]),
    earth = required(QI[(heavenIndex + 3) % 6]);
  const sixQi = qiSteps(year, heavenIndex);
  const startUtcMs = required(sixQi[0]).startUtcMs,
    endUtcMs = required(sixQi[5]).endUtcMs;
  return {
    ...classicalMetadata(input.time, 'wuyun:annual', 'wuyun.dahan.exact_qi.equal_fifths.v1'),
    year,
    calendar: 'proleptic_gregorian',
    yearBoundary: 'dahan_exact',
    yearGanzhi: {
      ...pillar,
      stem: getStemMeta(pillar.stemIndex).code,
      branch: getBranchMeta(pillar.branchIndex).code,
    },
    centralMovement: {
      element: movement,
      tone: TONES[movement],
      excess,
      magnitude: excess ? 'tai' : 'shao',
      clauseKey: 'wuyun:central' as const,
    },
    sitian: heaven,
    zaiquan: earth,
    annualRelationship: getWuxingInteraction(heaven.element, movement),
    assimilation: assimilation(
      pillar.stemIndex,
      pillar.branchIndex,
      movement,
      heaven.element,
      earth.element,
    ),
    fiveMovements: movementSteps(startUtcMs, endUtcMs, movement, excess),
    sixQi,
    startUtcMs,
    endUtcMs,
    intervalConvention: 'half_open_utc_ms',
    activeQiStep:
      sixQi.find(
        (step) => input.time.utcEpochMs >= step.startUtcMs && input.time.utcEpochMs < step.endUtcMs,
      )?.step ?? null,
    observabilityLimitations: [
      {
        code: 'MEDICAL_DIAGNOSIS_PROHIBITED',
        severity: 'critical_boundary' as const,
        scope: ['diagnosis', 'treatment', 'medication', 'individual_health_prediction'],
        clauseKey: 'ethics:medical_diagnosis_prohibited' as const,
      },
      {
        code: 'MODERN_SOLAR_BOUNDARY_CONVENTION',
        severity: 'warning' as const,
        clauseKey: 'wuyun:boundaries' as const,
      },
    ],
  };
}

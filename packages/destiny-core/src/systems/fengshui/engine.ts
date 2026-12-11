import { required } from '../../primitives/checked.js';
import {
  buildChart,
  chengMen,
  annualFlyingStars,
  monthlyFlyingStars,
} from '@soul-atelier/xuankong';
import { findSolarTermInYearUtcMs, type CanonicalTimeContext } from '../../kernel/index.js';
import { getTrigramByMask, getWuxingInteraction, type Wuxing } from '../../primitives/index.js';
import { mod, requireInteger } from '../liuyao/engine.js';
// North=0, clockwise; labels are adapter identifiers, not a bundled prose corpus.
const MOUNTAINS = [
  'zi',
  'gui',
  'chou',
  'gen',
  'yin',
  'jia',
  'mao',
  'yi',
  'chen',
  'xun',
  'si',
  'bing',
  'wu',
  'ding',
  'wei',
  'kun',
  'shen',
  'geng',
  'you',
  'xin',
  'xu',
  'qian',
  'hai',
  'ren',
];
const UPSTREAM_MOUNTAINS = [
  '子',
  '癸',
  '丑',
  '艮',
  '寅',
  '甲',
  '卯',
  '乙',
  '辰',
  '巽',
  '巳',
  '丙',
  '午',
  '丁',
  '未',
  '坤',
  '申',
  '庚',
  '酉',
  '辛',
  '戌',
  '乾',
  '亥',
  '壬',
];
const GUA_MASK: Record<number, number> = { 1: 2, 2: 0, 3: 1, 4: 6, 6: 7, 7: 3, 8: 4, 9: 5 };
const MOUNTAIN_GUA = [1, 1, 8, 8, 8, 3, 3, 3, 4, 4, 4, 9, 9, 9, 2, 2, 2, 7, 7, 7, 6, 6, 6, 1];
const STAR_ELEMENTS: readonly Wuxing[] = [
  'water',
  'earth',
  'wood',
  'wood',
  'earth',
  'metal',
  'metal',
  'earth',
  'fire',
];
const YOUNIAN: Record<number, string> = {
  0: 'fuwei',
  1: 'huohai',
  2: 'jueming',
  3: 'tianyi',
  4: 'shengqi',
  5: 'liusha',
  6: 'wugui',
  7: 'yanian',
};
export function lifeGua(solarYear: number, gender: 'male' | 'female') {
  requireInteger(solarYear, 1800, 2399);
  if (gender !== 'male' && gender !== 'female') throw new TypeError('Invalid gender.');
  // 1900 male=1 female=5; the nine-year cycle spans century boundaries.
  let gua = gender === 'male' ? mod(1901 - solarYear - 1, 9) + 1 : mod(solarYear - 1895 - 1, 9) + 1;
  if (gua === 5) gua = gender === 'male' ? 2 : 8;
  return { gua, group: [1, 3, 4, 9].includes(gua) ? 'east' : 'west' };
}
export function solarYearAtLichun(time: CanonicalTimeContext): number {
  const year = new Date(time.utcEpochMs).getUTCFullYear();
  return time.utcEpochMs < findSolarTermInYearUtcMs(year, 'lichun') ? year - 1 : year;
}
export const XUANKONG_PAIR_MATRIX = Array.from({ length: 81 }, (_, i) => {
  const mountain = Math.floor(i / 9) + 1,
    water = (i % 9) + 1;
  return {
    key: `${mountain}_${water}`,
    mountain,
    water,
    relationship: getWuxingInteraction(
      required(STAR_ELEMENTS[mountain - 1]),
      required(STAR_ELEMENTS[water - 1]),
    ),
    sumTen: mountain + water === 10,
    same: mountain === water,
    clauseKey: `fengshui:pair.${mountain}_${water}` as const,
    classicalStatus: 'pending_edition_collation',
  };
});
export function starTimeliness(star: number, period: number) {
  requireInteger(star, 1, 9);
  requireInteger(period, 1, 9);
  const delta = mod(star - period, 9);
  return delta === 0 ? 'current' : delta === 1 ? 'next' : delta === 2 ? 'future' : 'retired';
}
export interface FengshuiInput {
  readonly completionTime: CanonicalTimeContext;
  readonly sittingDegrees: number;
  readonly overlayTime?: CanonicalTimeContext;
  readonly resident?: {
    readonly birthTime: CanonicalTimeContext;
    readonly gender: 'male' | 'female';
  };
  readonly chartMethod?: 'xiagua' | 'replacement';
}
export interface FengshuiResult {
  readonly solarYear: number;
  readonly period: number;
  readonly observationPeriod: number;
  readonly sittingMountain: string;
  readonly sittingDegrees: number;
  readonly offsetDegrees: number;
  readonly facingMountain: string;
  readonly sittingGua: number;
  readonly resident: ReturnType<typeof lifeGua> | null;
  readonly bazhai: readonly {
    gua: number;
    houseStar: string;
    residentStar: string | null;
    houseElement: Wuxing;
  }[];
  readonly warnings: readonly string[];
  readonly chartApplicability: string;
  readonly formation: string | null;
  readonly combinations: readonly {
    name: string;
    kind: string;
    palaces: readonly string[];
  }[];
  readonly chengmen: {
    readonly palace: string;
    readonly jue: readonly string[];
  } | null;
  readonly palaces: readonly {
    key: string;
    earth: number;
    period: number;
    mountain: number;
    water: number;
    row: number;
    col: number;
    pair: (typeof XUANKONG_PAIR_MATRIX)[number] & {
      mountainTimeliness: string;
      waterTimeliness: string;
      rating: string;
    };
    annualStar: number;
    monthlyStar: number;
  }[];
  readonly annual: {
    readonly solarYear: number;
    readonly center: number;
    readonly palaces: Readonly<Record<string, number>>;
  };
  readonly monthly: {
    readonly solarYear: number;
    readonly center: number;
    readonly monthBranch: string;
    readonly monthIndex: number;
    readonly palaces: Readonly<Record<string, number>>;
  };
  readonly observabilityLimitations: readonly ['external_landform_unobserved'];
  readonly adapterVersion: string;
}
export function evaluateFengshui(input: FengshuiInput): FengshuiResult {
  const { index, offset, warnings } = resolveCompass(input);
  const solarYear = solarYearAtLichun(input.completionTime);
  const chart = buildChart(solarYear, required(UPSTREAM_MOUNTAINS[index]));
  const overlay = input.overlayTime ?? input.completionTime;
  const overlayYear = solarYearAtLichun(overlay);
  const yearBranch = mod(overlayYear - 4, 12);
  // The upstream branch values are UTF-8 adapter codes, isolated here.
  const BRANCHES = [
    '子',
    '丑',
    '寅',
    '卯',
    '辰',
    '巳',
    '午',
    '未',
    '申',
    '酉',
    '戌',
    '亥',
  ] as const;
  const annual = annualFlyingStars(overlayYear);
  const monthly = monthlyFlyingStars(
    overlayYear,
    required(BRANCHES[yearBranch]),
    required(BRANCHES[overlay.pillars.month.branchIndex]),
  );
  const period = chart.period;
  const observationPeriod = mod(Math.floor((overlayYear - 1864) / 20), 9) + 1;
  const { sittingGua, resident, bazhai } = bazhaiChart(index, input);
  const applicable = Math.abs(offset) < 3;
  const palaces = chart.palaces.map((p) => ({
    key: p.key,
    earth: p.earth,
    period: p.period,
    mountain: p.mountain,
    water: p.water,
    row: p.row,
    col: p.col,
    pair: {
      ...required(XUANKONG_PAIR_MATRIX[(p.mountain - 1) * 9 + p.water - 1]),
      mountainTimeliness: starTimeliness(p.mountain, observationPeriod),
      waterTimeliness: starTimeliness(p.water, observationPeriod),
      rating: pairRating(applicable, p.mountain, p.water, observationPeriod),
    },
    annualStar: annual.palaces[p.key],
    monthlyStar: monthly.palaces[p.key],
  }));
  // Never copy the upstream explanatory prose into core results.
  return {
    solarYear,
    period,
    observationPeriod,
    sittingMountain: required(MOUNTAINS[index]),
    sittingDegrees: input.sittingDegrees,
    offsetDegrees: offset,
    facingMountain: required(MOUNTAINS[(index + 12) % 24]),
    sittingGua,
    resident,
    bazhai,
    warnings,
    chartApplicability: applicable ? 'applicable' : 'xiagua_preview_only',
    formation: applicable ? chart.formation : null,
    combinations: applicable
      ? chart.combinations.map((c) => ({ name: c.name, kind: c.kind, palaces: c.palaces ?? [] }))
      : [],
    chengmen: applicable ? chengMen(period, chart.facing) : null,
    palaces,
    annual,
    monthly,
    observabilityLimitations: ['external_landform_unobserved'] as const,
    adapterVersion: '@soul-atelier/xuankong@0.4.0',
  };
}

function resolveCompass(input: FengshuiInput) {
  if (
    !Number.isFinite(input.sittingDegrees) ||
    input.sittingDegrees < 0 ||
    input.sittingDegrees >= 360
  )
    throw new RangeError('Sitting degrees must be in [0,360).');
  if (input.chartMethod !== undefined && !['xiagua', 'replacement'].includes(input.chartMethod))
    throw new RangeError('Unknown chart method.');
  if (input.chartMethod === 'replacement')
    throw new RangeError('Replacement stars require an edition-qualified substitution table.');
  const index = mod(Math.floor((input.sittingDegrees + 7.5) / 15), 24);
  const center = index * 15,
    offset = mod(input.sittingDegrees - center + 180, 360) - 180;
  const warnings: string[] = [];
  if (Math.abs(offset) >= 3) warnings.push('replacement_chart_required');
  if (7.5 - Math.abs(offset) <= 0.5)
    warnings.push(
      (offset >= 0 ? index % 3 === 1 : index % 3 === 2) ? 'major_void_line' : 'minor_void_line',
    );
  // Each fenjin spans 3 degrees. A boundary warning carries the numeric measurement.
  if (Math.abs(mod(offset + 7.5, 3)) < 0.1) warnings.push('fenjin_boundary');
  return { index, offset, warnings };
}

function pairRating(applicable: boolean, mountain: number, water: number, period: number) {
  if (!applicable) return 'unresolved';
  if (mountain === period && water === period) return 'timely_pair';
  if (mountain === period || water === period) return 'partly_timely';
  return 'requires_landform';
}

function bazhaiChart(index: number, input: FengshuiInput) {
  const sittingGua = required(MOUNTAIN_GUA[index]);
  const resident = input.resident
    ? lifeGua(solarYearAtLichun(input.resident.birthTime), input.resident.gender)
    : null;
  const houseMask = required(GUA_MASK[sittingGua]);
  const bazhai = Object.entries(GUA_MASK).map(([gua, mask]) => ({
    gua: Number(gua),
    houseStar: required(YOUNIAN[houseMask ^ mask]),
    residentStar: resident ? required(YOUNIAN[required(GUA_MASK[resident.gua]) ^ mask]) : null,
    houseElement: getTrigramByMask(houseMask).wuxing,
  }));
  return { sittingGua, resident, bazhai };
}

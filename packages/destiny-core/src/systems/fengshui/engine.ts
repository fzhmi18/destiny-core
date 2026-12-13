import type { ObservabilityLimitation } from '../../types/index.js';
import { DestinyValidationError } from '../../types/errors.js';
import {
  MOUNTAINS,
  UPSTREAM_MOUNTAINS,
  GUA_MASK,
  MOUNTAIN_GUA,
  YOUNIAN,
} from './foundation.registry.js';
import { XUANKONG_PAIR_MATRIX } from './pairs.registry.js';
import { evaluateXuankongPair } from './pairs.js';
export { XUANKONG_PAIR_MATRIX };
export { starTimeliness } from './pairs.js';
import { required } from '../../primitives/checked.js';
import { requireOptionalPeer } from '../../primitives/optional-peer.js';
import { findSolarTermInYearUtcMs, type CanonicalTimeContext } from '../../kernel/index.js';
import { getTrigramByMask, type Wuxing } from '../../primitives/index.js';
import { mod, requireInteger } from '../liuyao/engine.js';

import type * as XuankongApi from '@soul-atelier/xuankong';
type XuankongModule = typeof XuankongApi;
let xuankongMod: XuankongModule | null = null;
let xuankongLoadError: unknown = null;
try {
  xuankongMod = await import('@soul-atelier/xuankong');
} catch (err) {
  xuankongLoadError = err;
}
function getXuankong(): XuankongModule {
  return requireOptionalPeer(
    xuankongMod,
    '@soul-atelier/xuankong',
    'destiny-core/systems/fengshui',
    xuankongLoadError,
  );
}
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
    pair: ReturnType<typeof evaluateXuankongPair>;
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
  readonly observabilityLimitations: readonly ObservabilityLimitation[];
  readonly adapterVersion: string;
}
export function evaluateFengshui(input: FengshuiInput): FengshuiResult {
  const xk = getXuankong();
  const { index, offset, warnings } = resolveCompass(input);
  const solarYear = solarYearAtLichun(input.completionTime);
  const chart = xk.buildChart(solarYear, required(UPSTREAM_MOUNTAINS[index]));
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
  const annual = xk.annualFlyingStars(overlayYear);
  const monthly = xk.monthlyFlyingStars(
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
    pair: evaluateXuankongPair(p.mountain, p.water, observationPeriod, applicable),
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
    chengmen: applicable ? xk.chengMen(period, chart.facing) : null,
    palaces,
    annual,
    monthly,
    observabilityLimitations: [
      {
        code: 'UNOBSERVABLE_EXTERNAL_LUANTOU',
        systemId: 'fengshui',
        affectedNodeIds: ['fengshui:chart'],
        severity: 'warning',
        clauseKey: 'fengshui:external_landform',
      },
    ],
    adapterVersion: '@soul-atelier/xuankong@0.4.0',
  };
}

function resolveCompass(input: FengshuiInput) {
  if (
    !Number.isFinite(input.sittingDegrees) ||
    input.sittingDegrees < 0 ||
    input.sittingDegrees >= 360
  )
    throw new DestinyValidationError('ERR_OUT_OF_RANGE', 'Sitting degrees must be in [0,360).');
  if (input.chartMethod !== undefined && !['xiagua', 'replacement'].includes(input.chartMethod))
    throw new DestinyValidationError('ERR_INVALID_PROFILE', 'Unknown chart method.');
  if (input.chartMethod === 'replacement')
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Replacement stars require an edition-qualified substitution table.',
    );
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

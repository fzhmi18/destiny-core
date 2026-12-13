import { DestinyValidationError } from 'destiny-core/types';
import { required } from './checked.js';
import { normalizeDegrees360 as norm } from 'destiny-core/primitives';
import type { QizhengChart } from './chart.js';
import { locateMansion } from './mansions.js';
import { DONGWEI_PALACE_ORDER } from './registries/foundation.registry.js';

export interface LimitPeriod {
  readonly palaceIndex: number;
  readonly startAge: number;
  readonly endAge: number;
  readonly startLongitudeDeg: number;
  readonly arcDeg: number;
  readonly startUtcMs: number;
  readonly endUtcMs: number;
}
export function buildDongweiLimits(chart: QizhengChart) {
  const p = chart.profile.limits;
  const model = p.entryAgeModel;
  const lifeLon = norm(chart.lifeLongitudeDeg);
  const effectiveLifeSign = Math.floor(lifeLon / 30);
  const degInSign = lifeLon - effectiveLifeSign * 30;
  const entryAge =
    p.entryAgeYears ??
    (model
      ? model.yearsAtReference + (degInSign - model.referenceDegree) * model.yearsPerDegree
      : null);
  const baseTotalYears = p.dongweiYears.reduce((a, b) => a + b, 0);
  const unavailable = {
    calibrationStatus: 'pending_collation' as const,
    baseTotalYears,
    configuredYears: p.dongweiYears,
    entryAgeYears: null,
    periods: [] as LimitPeriod[],
    mansionCrossings: [] as ReturnType<typeof crossingTable>,
  };
  if (p.startRule === 'pending_collation' || entryAge === null) return unavailable;
  if (entryAge <= 0)
    throw new DestinyValidationError(
      'ERR_OUT_OF_RANGE',
      'Configured Dongwei entry age must be positive.',
    );
  let age = 0;
  const periods = DONGWEI_PALACE_ORDER.map((palaceIndex, i) => {
    const duration = i === 0 ? entryAge : required(p.dongweiYears[i]);
    const startAge = age;
    age += duration;
    const startLongitudeDeg = i === 0 ? lifeLon : norm((effectiveLifeSign + i) * 30);
    return {
      palaceIndex,
      startAge,
      endAge: age,
      startLongitudeDeg,
      arcDeg: i === 0 ? 30 - degInSign : 30,
      startUtcMs: chart.utcMs + startAge * p.yearDays * 86400000,
      endUtcMs: chart.utcMs + age * p.yearDays * 86400000,
    };
  });
  return {
    calibrationStatus: 'custom' as const,
    baseTotalYears,
    configuredYears: p.dongweiYears,
    entryAgeYears: entryAge,
    periods,
    mansionCrossings: crossingTable(chart, periods),
    ageCalendar: 'elapsed_configured_yearDays_since_birth; not nominal lunar age',
    totalYears: baseTotalYears - required(p.dongweiYears[0]) + entryAge,
    annualPassages: annualPassages(chart, periods),
  };
}
function annualPassages(chart: QizhengChart, periods: readonly LimitPeriod[]) {
  return Array.from({ length: chart.profile.limits.annualTableHorizonYears }, (_, ageYears) => {
    const position = dongweiPositionAtAge(periods, ageYears);
    if (!position) return null;
    const utcMs = chart.utcMs + ageYears * chart.profile.limits.yearDays * 86400000;
    return {
      ageYears,
      utcMs,
      gregorianYear: new Date(utcMs).getUTCFullYear(),
      ...position,
      mansion: chart.profile.mansionRegistry
        ? locateMansion(position.longitudeDeg, chart.profile.mansionRegistry)
        : null,
      calibrationStatus: 'custom' as const,
    };
  }).filter((x) => x !== null);
}
function crossingTable(chart: QizhengChart, periods: readonly LimitPeriod[]) {
  const registry = chart.profile.mansionRegistry;
  if (!registry) return [];
  return periods
    .flatMap((period) =>
      registry.boundaries.flatMap((b) => {
        const offset = norm(b.startArcseconds / 3600 - period.startLongitudeDeg);
        if (offset >= period.arcDeg) return [];
        const fraction = offset / period.arcDeg;
        const age = period.startAge + fraction * (period.endAge - period.startAge);
        const utcMs = period.startUtcMs + fraction * (period.endUtcMs - period.startUtcMs);
        return [
          {
            palaceIndex: period.palaceIndex,
            enterMansion: b.code,
            ageYears: age,
            utcMs,
            gregorianYear: new Date(utcMs).getUTCFullYear(),
            calibrationStatus: 'custom' as const,
          },
        ];
      }),
    )
    .sort((a, b) => a.utcMs - b.utcMs);
}
export function dongweiPositionAtAge(periods: readonly LimitPeriod[], age: number) {
  if (!Number.isFinite(age) || age < 0)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid limit age.');
  const p = periods.find((x) => age >= x.startAge && age < x.endAge);
  if (!p) return null;
  return {
    palaceIndex: p.palaceIndex,
    longitudeDeg: norm(
      p.startLongitudeDeg + ((age - p.startAge) / (p.endAge - p.startAge)) * p.arcDeg,
    ),
  };
}
export function buildQizhengLimits(chart: QizhengChart) {
  const mode = chart.profile.limitSystem,
    p = chart.profile.limits;
  return {
    limitSystem: mode,
    dongwei: mode === 'zhuluo' ? null : buildDongweiLimits(chart),
    zhuluo:
      mode === 'dongwei'
        ? null
        : {
            calibrationStatus:
              p.zhuluoStartsDeg && p.zhuluoRatesDegPerYear ? 'custom' : 'pending_collation',
            startsDeg: p.zhuluoStartsDeg,
            ratesDegPerYear: p.zhuluoRatesDegPerYear,
            historicalAttribution:
              'explicit_project_three_linear_paths; not universal historical Zhuluo',
            startsBasis: p.zhuluoStartsBasis,
            slices: zhuluoSlices(chart),
          },
  };
}
export function zhuluoPositionsAtAge(chart: QizhengChart, age: number) {
  if (!Number.isFinite(age) || age < 0)
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Invalid limit age.');
  const { zhuluoStartsDeg: starts, zhuluoRatesDegPerYear: rates } = chart.profile.limits;
  if (!starts || !rates) return null;
  return starts.map((s, i) => {
    const origin = pZhuluoOrigin(chart, s);
    const longitudeDeg = norm(origin + required(rates[i]) * age);
    return {
      pathIndex: i,
      longitudeDeg,
      mansion: chart.profile.mansionRegistry
        ? locateMansion(longitudeDeg, chart.profile.mansionRegistry)
        : null,
      calibrationStatus: 'custom' as const,
    };
  });
}
function pZhuluoOrigin(chart: QizhengChart, start: number) {
  return chart.profile.limits.zhuluoStartsBasis === 'life_relative'
    ? chart.lifeLongitudeDeg + start
    : start;
}
function zhuluoSlices(chart: QizhengChart) {
  return Array.from({ length: chart.profile.limits.annualTableHorizonYears }, (_, ageYears) => ({
    ageYears,
    utcMs: chart.utcMs + ageYears * chart.profile.limits.yearDays * 86400000,
    paths: zhuluoPositionsAtAge(chart, ageYears),
    calibrationStatus: 'custom' as const,
  }));
}

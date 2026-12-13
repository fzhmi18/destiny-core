import { DestinyValidationError } from '../../types/errors.js';
import type { CanonicalTimeContext } from '../../kernel/index.js';
import { adaptIztro, type IztroChart } from './adapter.js';
import { DEFAULT_ZIWEI_PROFILE, type ZiweiRuleProfile, type ZiweiStem } from './profile.js';
import { flyingTransformations } from './graph.js';

export function computeZiweiOverlays(
  natal: CanonicalTimeContext,
  target: CanonicalTimeContext,
  gender: 'male' | 'female',
  profile: ZiweiRuleProfile = DEFAULT_ZIWEI_PROFILE,
) {
  if (target.utcEpochMs < natal.utcEpochMs)
    throw new DestinyValidationError('ERR_INVALID_OVERLAY', 'Overlay date precedes birth.');
  const chart = adaptIztro(natal, gender, profile);
  const date = target.effectiveSolarDate;
  const horoscope = chart
    .horoscope(
      `${date.year}-${date.month}-${date.day}`,
      Math.floor((Math.floor(date.secondsSinceMidnight / 3600) + 1) / 2),
    )
    .toJSON();
  const names = chart.palaces.map((p) => p.name);
  const birthMonth = effectiveLunarMonth(natal, profile);
  const currentMonth = effectiveLunarMonth(target, profile);
  const birthHour =
    Math.floor((Math.floor(natal.effectiveSolarDate.secondsSinceMidnight / 3600) + 1) / 2) % 12;
  const monthlyIndex =
    profile.monthlyMethod === 'taisui'
      ? mod12(horoscope.yearly.index + currentMonth - 1)
      : mod12(horoscope.yearly.index - birthMonth + birthHour + currentMonth);
  const expectedIndices = {
    decadal: horoscope.decadal.index,
    yearly: horoscope.yearly.index,
    monthly: monthlyIndex,
    daily: mod12(monthlyIndex + target.lunarDate.lunarDay - 1),
  };
  const dynamicLayers = (['decadal', 'yearly', 'monthly', 'daily'] as const).map((scope) => {
    const data = horoscope[scope];
    const shift = mod12(expectedIndices[scope] - data.index);
    return {
      scope,
      index: (data.index + shift) % 12,
      stem: data.heavenlyStem,
      palaces: chart.palaces.map((p) => ({
        natalIndex: p.index,
        natalName: p.name,
        overlayName: data.palaceNames[(p.index - shift + 12) % 12] ?? names[p.index],
      })),
      transformations: profile.sihuaTable[data.heavenlyStem as ZiweiStem].map((star, i) => ({
        star,
        transformation: ['lu', 'quan', 'ke', 'ji'][i] as string,
        palaceIndex: locate(chart, star),
      })),
    };
  });
  const layers = [natalLayer(chart, profile), ...dynamicLayers];
  const contacts = layers.flatMap((a, i) =>
    layers.slice(i + 1).flatMap((b) =>
      a.transformations.flatMap((x) =>
        b.transformations.flatMap((y) => {
          if (x.palaceIndex === null || y.palaceIndex === null) return [];
          const opposition = (x.palaceIndex + 6) % 12 === y.palaceIndex;
          const same = x.palaceIndex === y.palaceIndex;
          if (!opposition && !same) return [];
          const relation = contactKind(same, x.transformation, y.transformation);
          return [{ leftLayer: a.scope, rightLayer: b.scope, left: x, right: y, relation }];
        }),
      ),
    ),
  );
  return {
    layers,
    contacts,
    tripleStacks: detectTripleSihuaStacks(layers),
    annualBoundary: profile.annualBoundary,
    monthlyMethod: profile.monthlyMethod,
  };
}
export function detectTripleSihuaStacks(
  layers: readonly {
    readonly scope: string;
    readonly transformations: readonly {
      readonly transformation: string;
      readonly palaceIndex: number | null;
    }[];
  }[],
) {
  return Array.from({ length: 12 }, (_, palaceIndex) => palaceIndex).flatMap((palaceIndex) =>
    ['lu', 'ji'].flatMap((kind) => {
      const matches = layers.filter((layer) =>
        layer.transformations.some(
          (t) => t.palaceIndex === palaceIndex && t.transformation === kind,
        ),
      );
      return matches.flatMap((a, i) =>
        matches.slice(i + 1).flatMap((b, j) =>
          matches.slice(i + j + 2).map((c) => ({
            palaceIndex,
            transformation: kind,
            scopes: [a.scope, b.scope, c.scope],
            opposingJiScopes: layers
              .filter((layer) =>
                layer.transformations.some(
                  (t) => t.palaceIndex === (palaceIndex + 6) % 12 && t.transformation === 'ji',
                ),
              )
              .map((layer) => layer.scope),
          })),
        ),
      );
    }),
  );
}
function natalLayer(chart: IztroChart, profile: ZiweiRuleProfile) {
  const stem = chart.rawDates.chineseDate.yearly[0] as ZiweiStem;
  return {
    scope: 'natal',
    index: chart.palaces.find((p) => p.name === '命宫')?.index ?? 0,
    stem,
    palaces: chart.palaces.map((p) => ({
      natalIndex: p.index,
      natalName: p.name,
      overlayName: p.name,
    })),
    transformations: profile.sihuaTable[stem].map((star, i) => ({
      star,
      transformation: ['lu', 'quan', 'ke', 'ji'][i] as string,
      palaceIndex: locate(chart, star),
    })),
  };
}
const mod12 = (n: number) => ((n % 12) + 12) % 12;
function effectiveLunarMonth(time: CanonicalTimeContext, profile: ZiweiRuleProfile): number {
  const lunar = time.lunarDate;
  if (!lunar.isLeapMonth || profile.leapMonthPolicy === 'as_current_month') return lunar.lunarMonth;
  return (
    lunar.lunarMonth + Number(profile.leapMonthPolicy === 'as_next_month' || lunar.lunarDay > 15)
  );
}
function contactKind(same: boolean, left: string, right: string): string {
  if (!same) return left === 'ji' || right === 'ji' ? 'ji_opposition' : 'opposition';
  if (left === right && left === 'lu') return 'stacked_lu';
  return left === right && left === 'ji' ? 'stacked_ji' : 'overlay';
}
function locate(chart: ZiweiPairChart, star: string): number | null {
  return (
    chart.palaces.find((p) => [...p.majorStars, ...p.minorStars].some((s) => s.name === star))
      ?.index ?? null
  );
}
export interface ZiweiPairChart {
  readonly palaces: readonly {
    readonly index: number;
    readonly name: string;
    readonly heavenlyStem: string;
    readonly majorStars: readonly { readonly name: string }[];
    readonly minorStars: readonly { readonly name: string }[];
  }[];
}
export function ziweiPairFlying(
  a: ZiweiPairChart,
  b: ZiweiPairChart,
  profile: ZiweiRuleProfile = DEFAULT_ZIWEI_PROFILE,
  mode: 'romance' | 'partnership' = 'romance',
  otherProfile: ZiweiRuleProfile = profile,
) {
  const cross = (
    source: ZiweiPairChart,
    target: ZiweiPairChart,
    direction: 'a_to_b' | 'b_to_a',
    rules: ZiweiRuleProfile,
  ) =>
    source.palaces.flatMap((p) =>
      rules.sihuaTable[p.heavenlyStem as ZiweiStem].map((star, i) => ({
        direction,
        sourcePalace: p.index,
        sourceName: p.name,
        targetPalace: locate(target, star),
        star,
        transformation: ['lu', 'quan', 'ke', 'ji'][i] as string,
      })),
    );
  return {
    mode,
    contacts: [...cross(a, b, 'a_to_b', profile), ...cross(b, a, 'b_to_a', otherProfile)],
  };
}
export function diagnoseZiweiLines(
  chart: IztroChart,
  profile: ZiweiRuleProfile = DEFAULT_ZIWEI_PROFILE,
) {
  const edges = flyingTransformations(chart, profile);
  return chart.palaces
    .filter((p) => p.index < 6)
    .map((p) => ({
      palaces: [p.name, chart.palaces[p.index + 6]?.name],
      indices: [p.index, p.index + 6],
      transformations: edges.filter((e) =>
        [p.index, p.index + 6].includes(Number(e.sourceNodeId.split(':').at(-1))),
      ),
    }));
}

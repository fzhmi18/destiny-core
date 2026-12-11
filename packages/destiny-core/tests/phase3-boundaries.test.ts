import { describe, expect, it } from 'vitest';
import {
  resolveCanonicalTimeContext,
  findSolarTermInYearUtcMs,
  pillarFromGanzhiIndex,
  createSeededRng,
} from '../src/kernel/index.js';
import { evaluateFengshui, lifeGua, starTimeliness } from '../src/systems/fengshui/index.js';
import { evaluateAlmanac } from '../src/systems/almanac/index.js';
import { evaluateMeihua } from '../src/systems/meihua/index.js';
import { evaluateQimen } from '../src/systems/qimen/index.js';
import { castHexagram, evaluateLiuyao } from '../src/systems/liuyao/index.js';
import { drawCards } from '../src/systems/cards/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '2026-12-11T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.2,
  longitudeDeg: 121.5,
  useTrueSolarTime: false,
});
const mountains = [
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
describe('Phase 3 environment boundaries (independent geometric and epoch expectations)', () => {
  it.each(
    mountains.map((mountain, i) => ({
      mountain,
      degrees: i * 15,
      facing: mountains[(i + 12) % 24],
    })),
  )('mountain center $mountain at $degrees degrees', ({ mountain, degrees, facing }) => {
    const c = evaluateFengshui({
      completionTime: time,
      sittingDegrees: degrees,
      resident: { birthTime: time, gender: 'female' },
    });
    expect(c.sittingMountain).toBe(mountain);
    expect(c.facingMountain).toBe(facing);
    expect(c.chartApplicability).toBe('applicable');
    expect(c.offsetDegrees).toBe(0);
    for (const layer of ['period', 'mountain', 'water'] as const)
      expect([...c.palaces.map((p) => p[layer])].sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(c.bazhai).toHaveLength(8);
  });
  it.each(mountains.map((mountain, i) => ({ mountain, degrees: (i * 15 + 7.5) % 360 })))(
    'void line after $mountain does not produce a definitive formation',
    ({ degrees }) => {
      const c = evaluateFengshui({ completionTime: time, sittingDegrees: degrees });
      expect(c.chartApplicability).toBe('xiagua_preview_only');
      expect(c.formation).toBeNull();
      expect(c.combinations).toEqual([]);
      expect(c.warnings).toContain('replacement_chart_required');
      expect(c.warnings.some((w) => w.endsWith('void_line'))).toBe(true);
      expect(c.palaces.every((p) => p.pair.rating === 'unresolved')).toBe(true);
    },
  );
  it.each([-360, -1, 360, 361, NaN, Infinity, -Infinity])(
    'rejects invalid measured bearing %s',
    (degrees) => {
      expect(() => evaluateFengshui({ completionTime: time, sittingDegrees: degrees })).toThrow();
    },
  );
  it.each(
    Array.from({ length: 9 }, (_, i) => ({
      year: 1864 + 20 * i,
      before: i === 0 ? 9 : i,
      after: i + 1,
    })),
  )('exact Lichun period transition $year', ({ year, before, after }) => {
    const boundary = findSolarTermInYearUtcMs(year, 'lichun');
    expect(
      evaluateFengshui({ completionTime: { ...time, utcEpochMs: boundary - 1 }, sittingDegrees: 0 })
        .period,
    ).toBe(before);
    expect(
      evaluateFengshui({ completionTime: { ...time, utcEpochMs: boundary }, sittingDegrees: 0 })
        .period,
    ).toBe(after);
  });
  it('uses the Qian house eight wandering stars in compass order', () => {
    const c = evaluateFengshui({ completionTime: time, sittingDegrees: 315 });
    expect(c.bazhai.map((p) => [p.gua, p.houseStar])).toEqual([
      [1, 'liusha'],
      [2, 'yanian'],
      [3, 'wugui'],
      [4, 'huohai'],
      [6, 'fuwei'],
      [7, 'shengqi'],
      [8, 'tianyi'],
      [9, 'jueming'],
    ]);
    expect(lifeGua(1990, 'male')).toEqual({ gua: 1, group: 'east' });
    expect(lifeGua(1990, 'female')).toEqual({ gua: 8, group: 'west' });
  });
  it('rejects unsupported replacement charts and invalid resident sex/year', () => {
    expect(() =>
      evaluateFengshui({ completionTime: time, sittingDegrees: 0, chartMethod: 'replacement' }),
    ).toThrow();
    expect(() =>
      evaluateFengshui({ completionTime: time, sittingDegrees: 0, chartMethod: 'bad' as 'xiagua' }),
    ).toThrow();
    expect(() => lifeGua(1700, 'male')).toThrow();
    expect(() => lifeGua(2000, 'bad' as 'male')).toThrow();
    expect(() => starTimeliness(0, 9)).toThrow();
    expect(starTimeliness(1, 9)).toBe('next');
    expect(starTimeliness(2, 9)).toBe('future');
  });
});

describe('Divination input and permission boundaries', () => {
  it.each(Array.from({ length: 64 }, (_, mask) => mask))(
    'all moving subsets of original mask %i preserve positional return permission',
    (mask) => {
      for (let moving = 0; moving < 64; moving++) {
        const values = Array.from({ length: 6 }, (_, i) =>
          (mask >> i) & 1 ? ((moving >> i) & 1 ? 9 : 7) : (moving >> i) & 1 ? 6 : 8,
        );
        const c = evaluateLiuyao({
          cast: { method: 'coins', lines: values },
          monthBranch: moving % 12,
          dayGanzhi: (mask + moving) % 60,
          questionDomain: 'wealth_investment',
          anchorUtcMs: time.utcEpochMs,
          responseDays: 12,
        });
        expect(c.original.mask6).toBe(mask);
        expect(c.changed.mask6).toBe(mask ^ moving);
        expect(
          c.effects
            .filter((e) => e.tier === 3)
            .every((e) => e.source.replace('changed:', '') === e.target.replace('line:', '')),
        ).toBe(true);
        expect(
          c.effects
            .filter((e) => e.tier === 2)
            .every((e) => e.source.startsWith('line:') && e.target.startsWith('line:')),
        ).toBe(true);
        expect(
          c.responseWindows.every(
            (w) => w.startUtcMs >= time.utcEpochMs && w.endUtcMs <= time.utcEpochMs + 12 * 86400000,
          ),
        ).toBe(true);
      }
    },
  );
  it('validates cast indices, missing rng, UTC response anchors and domain', () => {
    expect(() => castHexagram({ method: 'rng' })).toThrow();
    expect(() => castHexagram({ method: 'coins', lines: [6, 7, 8, 9, 7, 10] })).toThrow();
    expect(() => castHexagram({ method: 'numbers', upper: 0, lower: 1, moving: 1 })).toThrow();
    expect(() =>
      castHexagram({ method: 'time', yearBranch: 12, lunarMonth: 1, lunarDay: 1, hourBranch: 0 }),
    ).toThrow();
    expect(
      castHexagram({ method: 'time', yearBranch: 0, lunarMonth: 1, lunarDay: 1, hourBranch: 0 })
        .movingLines,
    ).toEqual([4]);
    const base = {
      cast: { method: 'rng' as const },
      monthBranch: 0,
      dayGanzhi: 0,
      questionDomain: 'general_inquiry' as const,
    };
    expect(() => evaluateLiuyao({ ...base, anchorUtcMs: NaN }, createSeededRng('x'))).toThrow();
    expect(() =>
      evaluateLiuyao({ ...base, questionDomain: 'bad' as 'general_inquiry' }, createSeededRng('x')),
    ).toThrow();
    expect(() => evaluateLiuyao({ ...base, responseDays: 0 }, createSeededRng('x'))).toThrow();
    expect(
      drawCards(
        { spread: 'timeline', reversals: false },
        createSeededRng('no-reverse'),
      ).cards.every((c) => !c.reversed),
    ).toBe(true);
    expect(() => drawCards({ spread: 'bad' as 'timeline' }, createSeededRng('x'))).toThrow();
  });
  it('keeps direction casting and month strength explicit', () => {
    expect(
      evaluateMeihua({
        cast: { method: 'direction', upperPalace: 6, lowerPalace: 2, moving: 4 },
        monthBranch: 2,
      }).bodyPosition,
    ).toBe('lower');
    expect(() =>
      evaluateMeihua({
        cast: { method: 'direction', upperPalace: 5, lowerPalace: 2, moving: 4 },
        monthBranch: 2,
      }),
    ).toThrow();
    expect(
      evaluateMeihua({
        cast: { method: 'time', yearBranch: 0, lunarMonth: 1, lunarDay: 1, hourBranch: 0 },
        monthBranch: 2,
      }).cast.movingLines,
    ).toEqual([4]);
  });
  it('conserves all rotating plates across sixty hour pillars and both center lodgings', () => {
    for (let ganzhi = 0; ganzhi < 60; ganzhi++)
      for (const centerLodge of ['kun2', 'kun2_gen8'] as const) {
        const c = evaluateQimen(
          {
            ...time,
            pillars: {
              ...time.pillars,
              hour: pillarFromGanzhiIndex(ganzhi),
              day: pillarFromGanzhiIndex(ganzhi),
            },
          },
          { bureauMethod: 'maoshan', centerLodge },
        );
        expect(new Set(c.palaces.flatMap((p) => p.heavenStems)).size).toBe(9);
        expect(new Set(c.palaces.flatMap((p) => p.stars)).size).toBe(9);
        expect(new Set(c.palaces.flatMap((p) => p.gates)).size).toBe(8);
        expect(c.palaces.flatMap((p) => p.hiddenStems)).toHaveLength(9);
      }
    for (const options of [
      { bureauMethod: 'bad' },
      { plateMethod: 'bad' },
      { centerLodge: 'bad' },
      { plateMethod: 'feipan' },
    ])
      expect(() => evaluateQimen(time, options as never)).toThrow();
  });
  it('calendar index outputs stay bounded across a full Jiazi and all solar-month branches', () => {
    for (let day = 0; day < 60; day++) {
      const c = evaluateAlmanac({
        ...time,
        pillars: {
          ...time.pillars,
          day: pillarFromGanzhiIndex(day),
          month: pillarFromGanzhiIndex(day % 12),
        },
      });
      expect(c.duty).toBeGreaterThanOrEqual(0);
      expect(c.duty).toBeLessThan(12);
      expect(c.deity).toBeGreaterThanOrEqual(0);
      expect(c.deity).toBeLessThan(12);
      expect(c.mansion).toBeGreaterThanOrEqual(0);
      expect(c.mansion).toBeLessThan(28);
    }
  });
});

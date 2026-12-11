import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import {
  evaluateQimen,
  resolveQimenStemPair,
  resolveZhirunHalfYear,
} from '../src/systems/qimen/index.js';

it('intercalates only the final term of a half year, in whole fifteen-day blocks', () => {
  const half = { startDay: 100, endDay: 295, solstice: 'dongzhi' as const };
  expect(resolveZhirunHalfYear(279, half)).toMatchObject({
    term: 'mangzhong',
    yuan: 2,
    intercalary: false,
  });
  expect(resolveZhirunHalfYear(280, half)).toMatchObject({
    term: 'mangzhong',
    yuan: 0,
    intercalary: true,
  });
  expect(resolveZhirunHalfYear(294, half)).toMatchObject({
    term: 'mangzhong',
    yuan: 2,
    intercalary: true,
  });
  expect(() => resolveZhirunHalfYear(295, half)).toThrow();
  expect(resolveZhirunHalfYear(280, { ...half, solstice: 'xiazhi' })).toMatchObject({
    term: 'daxue',
  });
});
it('flies all nine stars and instruments independently through the numbered palaces', () => {
  const time = resolveCanonicalTimeContext({
    localIso: '2026-12-11T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2,
    longitudeDeg: 121.5,
    useTrueSolarTime: false,
  });
  const c = evaluateQimen(time, { bureauMethod: 'zhirun', plateMethod: 'feipan' });
  expect(c.palaces.every((p) => p.stars.length === 1 && p.heavenStems.length === 1)).toBe(true);
  expect(new Set(c.palaces.flatMap((p) => p.stars)).size).toBe(9);
  expect(new Set(c.palaces.flatMap((p) => p.gates)).size).toBe(8);
  expect(new Set(c.palaces.flatMap((p) => p.spirits)).size).toBe(8);
  expect(c.calendar?.method).toBe('zhirun');
  expect(c.plateConvention).toContain('project');
});
it('resolves every Jia alias with each of the six xun instruments before actual lookup', () => {
  for (const instrument of [4, 5, 6, 7, 8, 9]) {
    for (let h = 0; h < 10; h++)
      for (let e = 0; e < 10; e++) {
        const r = resolveQimenStemPair(h, e, instrument);
        expect(r.heaven).toBe(h === 0 ? instrument : h);
        expect(r.earth).toBe(e === 0 ? instrument : e);
        expect(r.name).toBeTruthy();
        expect(r.meaning).toBeTruthy();
        expect(r.clauseKey).toBe(`qimen:stem.${r.heaven}_${r.earth}`);
      }
  }
  expect(resolveQimenStemPair(4, 2, 4).name).toBe('dragon_returns');
  expect(resolveQimenStemPair(2, 4, 4).name).toBe('bird_enters_nest');
  expect(() => resolveQimenStemPair(0, 1, 1)).toThrow();
});
it('checks explicit project flying placements for Yang One, Yi-Chou hour', () => {
  const base = resolveCanonicalTimeContext({
    localIso: '2026-12-25T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2,
    longitudeDeg: 121.5,
    useTrueSolarTime: false,
  });
  const time = {
    ...base,
    solarTerms: {
      ...base.solarTerms,
      currentTerm: { ...base.solarTerms.currentTerm, code: 'dongzhi' as const, termIndex: 23 },
    },
    pillars: {
      ...base.pillars,
      day: { ...base.pillars.day, stemIndex: 0, branchIndex: 0, ganzhiIndex: 0 },
      hour: { stemIndex: 1, branchIndex: 1, ganzhiIndex: 1 },
    },
  };
  const c = evaluateQimen(time, { plateMethod: 'feipan' });
  expect(c.bureau).toBe(1);
  expect(c.chiefTarget).toBe(9);
  expect(c.gateTarget).toBe(2);
  expect(c.palaces.map((p) => p.heavenStems[0])).toEqual([5, 6, 7, 8, 9, 3, 2, 1, 4]);
  expect(c.palaces.map((p) => p.stars[0])).toEqual([
    'rui',
    'chong',
    'fu',
    'qin',
    'xin',
    'zhu',
    'ren',
    'ying',
    'peng',
  ]);
  expect(c.palaces.find((p) => p.palace === 2)?.gates).toEqual(['rest']);
  expect(c.palaces.find((p) => p.palace === 9)?.spirits).toEqual(['chief']);
});
it('preserves flight layers in both dun and all sixty hour pillars', () => {
  for (const iso of ['2026-06-25T12:00:00', '2026-12-25T12:00:00']) {
    const base = resolveCanonicalTimeContext({
      localIso: iso,
      ianaTimeZone: 'Asia/Shanghai',
      latitudeDeg: 31.2,
      longitudeDeg: 121.5,
      useTrueSolarTime: false,
    });
    for (let hour = 0; hour < 60; hour++) {
      const c = evaluateQimen(
        {
          ...base,
          pillars: {
            ...base.pillars,
            hour: { stemIndex: hour % 10, branchIndex: hour % 12, ganzhiIndex: hour },
          },
        },
        { plateMethod: 'feipan' },
      );
      expect(c.palaces.flatMap((p) => p.heavenStems).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      expect(c.palaces.every((p) => p.stars.length === 1)).toBe(true);
      expect(c.palaces.flatMap((p) => p.gates)).toHaveLength(8);
      expect(c.palaces.flatMap((p) => p.spirits)).toHaveLength(8);
      expect(c.palaces.find((p) => p.palace === c.chiefTarget)?.spirits).toContain('chief');
    }
  }
});

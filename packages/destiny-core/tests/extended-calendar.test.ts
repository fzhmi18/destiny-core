import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import { evaluateXiaoliuren } from '../src/systems/xiaoliuren/index.js';
import { evaluateJinkoujue } from '../src/systems/jinkoujue/index.js';
import { jinkoujueAnalysis } from '../src/systems/jinkoujue/rules.js';

const base = {
  localIso: '2024-02-10T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 120,
  useTrueSolarTime: false,
} as const;
const time = resolveCanonicalTimeContext(base);
it('uses inclusive lunar counting and fully computes number palaces', () => {
  const result = evaluateXiaoliuren({ time, mode: 'time' });
  expect(result.numbers).toEqual([1, 1, 7]);
  expect(result.monthPalace.code).toBe('da_an');
  expect(result.mainPalace.code).toBe('da_an');
  const numbers = evaluateXiaoliuren({ time, mode: 'numbers', numbers: [3, 5, 5] });
  expect([numbers.monthPalace.index, numbers.dayPalace.index, numbers.hourPalace.index]).toEqual([
    2, 0, 4,
  ]);
  expect(
    evaluateXiaoliuren({ time, mode: 'numbers', numbers: [9, 1, 1], rule: 'nine_palaces' })
      .mainPalace.code,
  ).toBe('tian_de');
});
it('honors leap month and L0 day boundary through month rollover', () => {
  const leap = resolveCanonicalTimeContext({ ...base, localIso: '2023-03-22T12:00:00' });
  expect(evaluateXiaoliuren({ time: leap, mode: 'time' }).numbers.slice(0, 2)).toEqual([2, 1]);
  expect(
    evaluateXiaoliuren({ time: leap, mode: 'time', leapMonthPolicy: 'next_month' }).numbers.slice(
      0,
      2,
    ),
  ).toEqual([3, 1]);
  const late = resolveCanonicalTimeContext({
    ...base,
    localIso: '2024-02-09T23:30:00',
    ziHourMode: 'roll_day_at_23',
  });
  expect(evaluateXiaoliuren({ time: late, mode: 'time' }).numbers).toEqual([1, 1, 1]);
});
it('preserves boundary alerts and rejects unknown-hour time casting', () => {
  const boundary = resolveCanonicalTimeContext({ ...base, localIso: '2024-02-10T00:00:00' });
  expect(evaluateXiaoliuren({ time: boundary, mode: 'time' }).boundaryAlerts).toEqual(
    boundary.boundaryAlerts,
  );
  const unknown = resolveCanonicalTimeContext({ ...base, timePrecision: 'unknown_hour' });
  expect(() => evaluateXiaoliuren({ time: unknown, mode: 'time' })).toThrowError(
    expect.objectContaining({ code: 'ERR_UNKNOWN_HOUR' }),
  );
  expect(
    evaluateXiaoliuren({ time: unknown, mode: 'numbers', numbers: [1, 1, 1] }).mainPalace.index,
  ).toBe(0);
  expect(() => evaluateXiaoliuren({ time, mode: 'numbers', numbers: [0, 1, 1] })).toThrowError(
    expect.objectContaining({ code: 'ERR_OUT_OF_RANGE' }),
  );
});
it('jinkoujue builds all four positions independently and replays random earth division', () => {
  const result = evaluateJinkoujue({ time, mode: 'random', seed: 'jk' });
  expect(result.positions.map((p) => p.role)).toEqual(['renyuan', 'guishen', 'jiangshen', 'difen']);
  expect(result.samplingRecords).toHaveLength(1);
  expect(
    evaluateJinkoujue({
      time,
      mode: 'random',
      samples: result.samplingRecords.map((r) => r.value),
    }),
  ).toEqual(result);
  expect(evaluateJinkoujue({ time, mode: 'number', number: 13 }).positions[3]?.branchIndex).toBe(0);
  expect(evaluateJinkoujue({ time, mode: 'branch', branch: 11 }).positions[3]?.branchIndex).toBe(
    11,
  );
});
it('jinkoujue Five Rat stem, noble spirit and void pair match an independent Jia-day fixture', () => {
  // 2024-02-10 is Jia Chen. Day noble starts Chou; at Zi the last spirit is Tianhou/Hai.
  const result = evaluateJinkoujue({ time, mode: 'branch', branch: 0 });
  expect(time.pillars.day.stemIndex).toBe(0);
  expect(result.positions[0]?.stem).toBe('jia');
  expect(result.positions[1]).toMatchObject({ god: 'tianhou', branch: 'hai', stem: 'yi' });
  expect(result.voidBranches).toEqual([2, 3]);
  expect(result.dayNight).toMatchObject({ daytime: true, direction: 1, guirenStartBranch: 1 });
});
it('jinkoujue useful position and five directed motions obey the four-position rules', () => {
  const positions = [
    { role: 'renyuan', wuxing: 'wood', polarity: 'yang', branchIndex: null },
    { role: 'guishen', wuxing: 'metal', polarity: 'yin', branchIndex: 9 },
    { role: 'jiangshen', wuxing: 'wood', polarity: 'yin', branchIndex: 3 },
    { role: 'difen', wuxing: 'earth', polarity: 'yin', branchIndex: 1 },
  ] as const;
  const result = jinkoujueAnalysis(positions);
  expect(result.usefulPosition.role).toBe('renyuan');
  expect(result.motions.map((m) => m.code)).toEqual(['wife', 'official', 'thief']);
});

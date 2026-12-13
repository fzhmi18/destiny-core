import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import { evaluateBoneWeight } from '../src/systems/bone-weight/index.js';
import { evaluateKongming } from '../src/systems/kongming/index.js';
import { BONE_WEIGHT_TABLES } from '../src/systems/bone-weight/index.js';
const { year: YEAR_QIAN, month: MONTH_QIAN, day: DAY_QIAN, hour: HOUR_QIAN } = BONE_WEIGHT_TABLES;
const base = {
  localIso: '1984-02-02T10:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31,
  longitudeDeg: 120,
  useTrueSolarTime: false,
} as const;
const time = resolveCanonicalTimeContext(base);
it('uses lunar new year rather than Lichun and sums integer qian in the core', () => {
  const r = evaluateBoneWeight({ time, gender: 'female' });
  expect(r.yearIndex).toBe(0);
  expect(r.weightsQian).toEqual({ year: 12, month: 6, day: 5, hour: 16 });
  expect([r.totalQian, r.liang, r.qian]).toEqual([39, 3, 9]);
  expect(r.adoptedLunar).toMatchObject({ year: 1984, month: 1, day: 1 });
});
it('exercises every possible table sum and preserves 1946 witness differences', () => {
  const totals = new Set<number>();
  for (const y of YEAR_QIAN)
    for (const m of MONTH_QIAN)
      for (const d of DAY_QIAN) for (const h of HOUR_QIAN) totals.add(y + m + d + h);
  expect(Math.min(...totals)).toBe(21);
  expect(Math.max(...totals)).toBe(71);
  expect(YEAR_QIAN[25]).toBe(8);
  expect(YEAR_QIAN[59]).toBe(7);
});
it('honors leap halves and L0 late-Zi day rollover', () => {
  const leap = resolveCanonicalTimeContext({ ...base, localIso: '2023-04-06T12:00:00' });
  expect(evaluateBoneWeight({ time: leap, gender: 'male' }).adoptedLunar.month).toBe(2);
  expect(
    evaluateBoneWeight({ time: leap, gender: 'male', leapMonthPolicy: 'split_at_15' }).adoptedLunar
      .month,
  ).toBe(3);
  const late = resolveCanonicalTimeContext({
    ...base,
    localIso: '2024-02-09T23:30:00',
    ziHourMode: 'roll_day_at_23',
  });
  expect(evaluateBoneWeight({ time: late, gender: 'male' }).adoptedLunar).toMatchObject({
    year: 2024,
    month: 1,
    day: 1,
  });
  const unknown = resolveCanonicalTimeContext({ ...base, timePrecision: 'unknown_hour' });
  expect(() => evaluateBoneWeight({ time: unknown, gender: 'male' })).toThrowError(
    expect.objectContaining({ code: 'ERR_UNKNOWN_HOUR' }),
  );
});
// Independent fixture from NCL-003877387 pp.63-69; it is not binary ordinal order.
const faces = [
  '11111',
  '10000',
  '01000',
  '00100',
  '00010',
  '00001',
  '11000',
  '10100',
  '10001',
  '10010',
  '01100',
  '01010',
  '01001',
  '00110',
  '00101',
  '00011',
  '11100',
  '11010',
  '11001',
  '10110',
  '10101',
  '10011',
  '01110',
  '01101',
  '01011',
  '00111',
  '01111',
  '11011',
  '10111',
  '11110',
  '00000',
  '11101',
];
it('locates all 32 distinct five-face patterns according to the printed witness', () => {
  expect(new Set(faces).size).toBe(32);
  faces.forEach((face, index) => {
    const bits = Array.from(face, (c) => Number(c) as 0 | 1);
    const r = evaluateKongming({ time, manualBits: bits });
    expect(r.guaNumber).toBe(index + 1);
    expect(r.samplingRecords).toEqual([]);
    expect(r.symbols).toEqual(bits.map((bit) => (bit === 1 ? 'yang' : 'yin')));
    const replay = evaluateKongming({ time, samples: bits.map((bit) => (bit === 1 ? 0.5 : 0)) });
    expect(replay.guaNumber).toBe(index + 1);
    expect(replay.samplingRecords).toHaveLength(5);
  });
});
it('replays five actual random consumptions and rejects invalid modes', () => {
  const r = evaluateKongming({ time, seed: 'kongming' });
  expect(evaluateKongming({ time, samples: r.samplingRecords.map((s) => s.value) })).toEqual(r);
  expect(() => evaluateKongming({ time, samples: [0] })).toThrowError(
    expect.objectContaining({ code: 'ERR_SAMPLE_COUNT' }),
  );
  expect(() => evaluateKongming({ time, manualBits: [0, 1] })).toThrow();
  expect(() =>
    evaluateKongming({ time, manualBits: [0, 0, 0, 0, 0], samples: [0, 0, 0, 0, 0] }),
  ).toThrow();
});

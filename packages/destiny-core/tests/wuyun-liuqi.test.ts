import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext, findSolarTermInYearUtcMs } from '../src/kernel/index.js';
import { evaluateWuyunLiuqi } from '../src/systems/wuyun-liuqi/index.js';
const base = {
  ianaTimeZone: 'UTC',
  latitudeDeg: 0,
  longitudeDeg: 0,
  useTrueSolarTime: false,
} as const;
const time = resolveCanonicalTimeContext({ ...base, localIso: '2024-06-01T12:00:00' });
it('Jia Chen has excess earth, cold-water heaven and damp-earth ground', () => {
  const result = evaluateWuyunLiuqi({ time, year: 2024 });
  expect(result.yearGanzhi).toMatchObject({ stem: 'jia', branch: 'chen' });
  expect(result.centralMovement).toMatchObject({ element: 'earth', tone: 'gong', excess: true });
  expect(result.sitian.code).toBe('taiyang');
  expect(result.zaiquan.code).toBe('taiyin');
  expect(result.assimilation).toMatchObject({ tongTianfu: true, tianfu: false, suihui: true });
  expect(result.sixQi[2]?.guest).toEqual(result.sitian);
  expect(result.sixQi[5]?.guest).toEqual(result.zaiquan);
  expect(result.fiveMovements.map((s) => s.host.element)).toEqual([
    'wood',
    'fire',
    'earth',
    'metal',
    'water',
  ]);
  expect(result.fiveMovements.map((s) => s.guest.element)).toEqual([
    'earth',
    'metal',
    'water',
    'wood',
    'fire',
  ]);
  expect(result.observabilityLimitations[0]).toMatchObject({
    code: 'MEDICAL_DIAGNOSIS_PROHIBITED',
    severity: 'critical_boundary',
  });
});
it.each([1978, 2038, 2009, 2069, 2005])('recognizes Taiyi Tianfu for %s', (year) => {
  expect(evaluateWuyunLiuqi({ time, year }).assimilation.taiyiTianfu).toBe(true);
});
it('matches independent full-cycle assimilation counts, including Ding Mao Suihui', () => {
  const flags = Array.from(
    { length: 60 },
    (_, index) => evaluateWuyunLiuqi({ time, year: 1984 + index }).assimilation,
  );
  expect(flags.filter((f) => f.tianfu)).toHaveLength(12);
  expect(flags.filter((f) => f.suihui)).toHaveLength(8);
  expect(flags.filter((f) => f.taiyiTianfu)).toHaveLength(4);
  expect(flags.filter((f) => f.tongTianfu)).toHaveLength(6);
  expect(flags.filter((f) => f.tongSuihui)).toHaveLength(6);
  expect(evaluateWuyunLiuqi({ time, year: 1987 }).assimilation.suihui).toBe(true);
});
it('all 201 years have continuous exact solar-term Qi steps and five movement intervals', () => {
  for (let year = 1900; year <= 2100; year++) {
    const result = evaluateWuyunLiuqi({ time, year });
    expect(result.sixQi).toHaveLength(6);
    expect(result.fiveMovements).toHaveLength(5);
    for (const steps of [result.sixQi, result.fiveMovements]) {
      expect(steps[0]?.startUtcMs).toBe(result.startUtcMs);
      expect(steps.at(-1)?.endUtcMs).toBe(result.endUtcMs);
      steps.slice(1).forEach((s, i) => expect(s.startUtcMs).toBe(steps[i]?.endUtcMs));
    }
    expect(result.sixQi.map((s) => s.start.code)).toEqual([
      'dahan',
      'chunfen',
      'xiaoman',
      'dashu',
      'qiufen',
      'xiaoxue',
    ]);
  }
});
it('changes Dahan year at the astronomical instant, regardless of host zone', () => {
  const ms = findSolarTermInYearUtcMs(2024, 'dahan');
  const at = (value: number) =>
    resolveCanonicalTimeContext({ ...base, localIso: new Date(value).toISOString().slice(0, 19) });
  expect(evaluateWuyunLiuqi({ time: at(ms - 1000) }).year).toBe(2023);
  expect(evaluateWuyunLiuqi({ time: at(ms + 1000) }).year).toBe(2024);
  expect(evaluateWuyunLiuqi({ time: at(ms + 1000) }).activeQiStep).toBe(1);
  for (const year of [1899, 2101, 2000.5, NaN])
    expect(() => evaluateWuyunLiuqi({ time, year })).toThrowError(
      expect.objectContaining({ code: 'ERR_OUT_OF_RANGE' }),
    );
});

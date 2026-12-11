import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import { evaluateQimen, QIMEN_BUREAUS, QIMEN_STEM_MATRIX } from '../src/systems/qimen/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '2026-12-11T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.2,
  longitudeDeg: 121.5,
  useTrueSolarTime: false,
});
it('contains all 24 term triplets and 100 distinct ordered stem pairs', () => {
  expect(Object.keys(QIMEN_BUREAUS)).toHaveLength(24);
  expect(QIMEN_BUREAUS.dongzhi).toEqual([1, 7, 4]);
  expect(QIMEN_BUREAUS.xiazhi).toEqual([9, 3, 6]);
  expect(QIMEN_STEM_MATRIX).toHaveLength(100);
  expect(new Set(QIMEN_STEM_MATRIX.map((c) => c.key)).size).toBe(100);
});
it('conserves earth instruments, rotating stars, eight gates and eight spirits', () => {
  const c = evaluateQimen(time);
  expect(c.dun).toBe('yin');
  expect(c.palaces).toHaveLength(9);
  expect(new Set(c.palaces.flatMap((p) => p.earthStems)).size).toBe(9);
  expect(c.palaces.flatMap((p) => p.stars)).toHaveLength(9);
  expect(c.palaces.flatMap((p) => p.gates)).toHaveLength(8);
  expect(c.palaces.flatMap((p) => p.spirits)).toHaveLength(8);
  expect(c.palaces.flatMap((p) => p.heavenStems)).toHaveLength(9);
});
it('rejects missing hour and unsupported school calendar instead of relabeling chaibu', () => {
  expect(() => evaluateQimen({ ...time, pillars: { ...time.pillars, hour: null } })).toThrow();
  expect(() => evaluateQimen(time, { bureauMethod: 'zhirun' })).toThrow('zhirun');
});

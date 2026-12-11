import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext, findSolarTermInYearUtcMs } from 'destiny-core/kernel';
import { accumulateTaiyi, resolveTaiyiDun, TaiyiRuleProfileSchema } from '../src/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '2024-08-12T10:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
});
it('makes the year offset and each quotient/remainder public', () => {
  const a = accumulateTaiyi(time, TaiyiRuleProfileSchema.parse({}));
  expect(a.years).toBe(10155941);
  expect(a.bureau).toBe((10155940 % 72) + 1);
  expect(a.ledger.length).toBeGreaterThan(5);
});
it.each(['dongzhi', 'xiazhi'] as const)('switches at L0 %s within one second', (term) => {
  const ms = findSolarTermInYearUtcMs(2024, term);
  const before = resolveTaiyiDun(ms - 1000),
    at = resolveTaiyiDun(ms),
    after = resolveTaiyiDun(ms + 1000);
  expect(before.dun).not.toBe(at.dun);
  expect(after.dun).toBe(at.dun);
  expect(at.previousBoundaryUtcMs).toBe(ms);
});
it('preserves the 72 bureau cycle for explicit custom year offsets', () => {
  const a = accumulateTaiyi(
    time,
    TaiyiRuleProfileSchema.parse({ epochSystem: 'custom_epoch', customEpochOffset: 0 }),
  );
  const b = accumulateTaiyi(
    time,
    TaiyiRuleProfileSchema.parse({ epochSystem: 'custom_epoch', customEpochOffset: 72 }),
  );
  expect(a.bureau).toBe(b.bureau);
  expect(b.years - a.years).toBe(72);
});
it('exposes the Siku Jinjing anchor and full accumulated hours rather than only a cycle residue', () => {
  const profile = TaiyiRuleProfileSchema.parse({
    epochSystem: 'jinjing_shijing',
    jinjingEpochBasis: 'siku_724_anchor',
    calcMode: 'hour',
  });
  const a = accumulateTaiyi(time, profile);
  expect(a.epoch.ceYearOffset).toBe(1936557);
  expect(a.hours).toBe((a.days - 1) * 12 + (time.pillars.hour?.branchIndex ?? 0) + 1);
  expect(((a.hours ?? 1) - 1) % 720).toBe(
    time.pillars.day.ganzhiIndex * 12 + (time.pillars.hour?.branchIndex ?? 0),
  );
});

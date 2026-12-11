import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext, findSolarTermInYearUtcMs } from 'destiny-core/kernel';
import { accumulateTaiyi, resolveTaiyiDun, TaiyiRuleProfileSchema } from '../src/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '2024-08-12T10:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
});
it('publishes a configurable daily calibration and advances continuously across its anchor', () => {
  const anchor = resolveCanonicalTimeContext({
    localIso: '2000-01-07T12:00:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 30,
    longitudeDeg: 120,
    useTrueSolarTime: false,
  });
  const profile = TaiyiRuleProfileSchema.parse({ calcMode: 'day' });
  const a = accumulateTaiyi(anchor, profile);
  expect(a.days).toBe(708047281);
  expect(a.bureau).toBe(1);
  expect(a.dayAnchorEpoch.civilJdn).toBe(2451551);
  expect(a.dayAnchorStatus).toBe('explicit_modern_calibration');
  const b = accumulateTaiyi(
    anchor,
    TaiyiRuleProfileSchema.parse({
      calcMode: 'day',
      dayAnchorEpoch: { ...profile.dayAnchorEpoch, accumulatedDay: 708047641 },
    }),
  );
  expect(b.days - a.days).toBe(360);
  expect(b.bureau).toBe(a.bureau);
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

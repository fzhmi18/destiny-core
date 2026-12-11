import { required } from '../src/primitives/checked.js';
import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import { projectAuspicious } from '../src/projectors/auspicious/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '2026-12-11T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.2,
  longitudeDeg: 121.5,
  useTrueSolarTime: false,
});
it('rejects clinical election without a medically approved interval', () => {
  expect(() =>
    projectAuspicious({
      activity: 'cesarean',
      candidates: [time],
      participants: [],
      childGender: 'female',
    }),
  ).toThrow('medical');
});
it('never promotes a candidate outside the medical interval', () => {
  const result = projectAuspicious({
    activity: 'cesarean',
    candidates: [time],
    participants: [],
    childGender: 'female',
    medicalWindow: {
      startUtcMs: time.utcEpochMs + 1,
      endUtcMs: time.utcEpochMs + 10000,
      clinicianApproved: true,
    },
  });
  expect(result.best).toBeNull();
  expect(required(result.candidates[0]).exclusionReasons).toContain('outside_medical_window');
  expect(result.medicalMetadata?.medicalPriority).toBe(true);
  expect(result.medicalMetadata?.disclaimerClauseKey).toBe('almanac:medical_priority');
});
it('conserves a visible signed ledger and emits three actual luck steps for birth candidates', () => {
  const result = projectAuspicious({
    activity: 'cesarean',
    candidates: [time],
    participants: [],
    childGender: 'male',
    medicalWindow: {
      startUtcMs: time.utcEpochMs - 1,
      endUtcMs: time.utcEpochMs + 1,
      clinicianApproved: true,
    },
  });
  const candidate = required(result.candidates[0]);
  expect(candidate.score).toBe(candidate.ledger.reduce((n, l) => n + l.delta, 0));
  expect(candidate.child?.firstThreeDayun).toHaveLength(3);
  expect(candidate.child?.pillars.hour).not.toBeNull();
});

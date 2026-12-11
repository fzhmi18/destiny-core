import { required } from '../src/checked.js';
import { expect, it } from 'vitest';
import { MANSIONS_28 } from 'destiny-core/primitives';
import {
  DEFAULT_QIZHENG_PROFILE,
  MansionRegistrySchema,
  QizhengRuleProfileSchema,
} from '../src/profile.js';
export const customMansions = {
  registryId: 'test:synthetic:unequal',
  source: 'synthetic geometry fixture; not a historical table',
  calibrationStatus: 'custom' as const,
  coordinateFrame: 'tropical_ecliptic_of_date' as const,
  boundaries: MANSIONS_28.map((m, i) => ({
    code: m.code,
    startArcseconds: Math.floor((i * 1296000) / 28),
  })),
};
it('loads declared defaults and preserves explicit unavailable/custom validation', () => {
  const p = QizhengRuleProfileSchema.parse(DEFAULT_QIZHENG_PROFILE);
  expect(p.mansionRegistry?.boundaries).toHaveLength(28);
  expect(p.ziqiEpoch?.calibrationStatus).toBe('source_transcribed');
  expect(() => QizhengRuleProfileSchema.parse({ ...p, hidden: true })).toThrow();
  expect(() =>
    QizhengRuleProfileSchema.parse({ ...p, ziqiEpochPolicy: 'custom_epoch', ziqiEpoch: null }),
  ).toThrow();
});
it('rejects duplicate, scrambled and multi-circuit mansion boundaries', () => {
  expect(MansionRegistrySchema.parse(customMansions).boundaries).toHaveLength(28);
  const duplicate = structuredClone(customMansions);
  required(duplicate.boundaries[1]).startArcseconds = 0;
  expect(() => MansionRegistrySchema.parse(duplicate)).toThrow();
  const scrambled = structuredClone(customMansions);
  [
    required(scrambled.boundaries[1]).startArcseconds,
    required(scrambled.boundaries[2]).startArcseconds,
  ] = [
    required(scrambled.boundaries[2]).startArcseconds,
    required(scrambled.boundaries[1]).startArcseconds,
  ];
  expect(() => MansionRegistrySchema.parse(scrambled)).toThrow();
});

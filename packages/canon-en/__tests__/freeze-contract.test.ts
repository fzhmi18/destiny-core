import { expect, it } from 'vitest';
import { MANSIONS_28 } from 'destiny-core/primitives';
import { DestinyValidationError } from 'destiny-core/types';
import { createCanonZhLoader } from '../../canon-zh/src/index.js';
import { createCanonEnLoader, validateCanonProvenance } from '../src/index.js';

it('keeps the complete bilingual key inventory symmetric, including boundary and transformation citations', () => {
  const en = createCanonEnLoader(),
    zh = createCanonZhLoader();
  expect([...en.keys()].sort()).toEqual([...zh.keys()].sort());
  for (const key of [
    'kernel:boundary.shichen_crossing',
    'kernel:boundary.dst_transition',
    'ziwei:ziwei_transformation_signals',
  ] as const) {
    for (const loader of [en, zh]) {
      const entry = loader.lookup(key);
      expect(entry).toBeDefined();
      expect(entry?.licenseBasis).toBe('original_synthesis');
      expect(entry?.sourceBook).toBeTruthy();
      expect(entry?.eraOrAuthor).toBeTruthy();
      expect(entry?.editionNote).toBeTruthy();
    }
  }
});

it('distinguishes all 308 mansion and 132 palace commentaries with no invented source-verified verdict', () => {
  const en = createCanonEnLoader();
  const keys = en.keys().filter((key) => /^qizheng:(mansion|placement)\./u.test(key));
  const entries = keys.map((key) => en.lookup(key));
  expect(keys).toHaveLength(440);
  expect(new Set(entries.map((entry) => entry?.summaryEn)).size).toBe(440);
  for (const entry of entries) {
    expect(entry?.interpretationStatus).toBe('structural_only');
    expect(entry?.licenseBasis).toBe('original_synthesis');
    expect(JSON.stringify(entry)).not.toMatch(/[\u3400-\u9fff]/u);
  }
  for (const mansion of MANSIONS_28) {
    const entry = en.lookup(`qizheng:mansion.sun.${mansion.code}`);
    expect(entry?.summaryEn.toLowerCase()).toContain(mansion.luminary);
  }
  expect(en.lookup('qizheng:mansion.jupiter.jiao')?.summaryEn).toContain('eastern Azure Dragon');
  expect(en.lookup('qizheng:placement.mars.wealth')?.summaryEn).toContain('resources, income');
});

it('exposes stable provenance errors while preserving RangeError compatibility', () => {
  try {
    validateCanonProvenance({});
    throw new Error('Expected invalid provenance to be rejected');
  } catch (error) {
    expect(error).toBeInstanceOf(RangeError);
    expect(error).toBeInstanceOf(DestinyValidationError);
    expect(error).toMatchObject({ code: 'ERR_INVALID_PROVENANCE' });
  }
});

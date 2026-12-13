import { expect, it } from 'vitest';
import { createCanonZhLoader, loadExtendedCanonZhEntry } from '../../canon-zh/src/index.js';
import { createCanonEnLoader, loadExtendedCanonEnEntry } from '../../canon-en/src/index.js';
const zh = createCanonZhLoader(),
  en = createCanonEnLoader();
it('resolves every finite Part 2 clause in both languages, with explicit edition states', async () => {
  const keys = [
    ...Array.from({ length: 51 }, (_, i) => `bone_weight:verse.${i + 21}` as const),
    ...Array.from({ length: 32 }, (_, i) => `kongming:gua.${i + 1}` as const),
    ...Array.from({ length: 384 }, (_, i) => `zhuge:lot.${i + 1}` as const),
    ...Array.from(
      { length: 92 },
      (_, i) => `temple_lots:ssgw.lot_${String(i + 1).padStart(2, '0')}` as const,
    ),
  ];
  for (const key of keys) {
    expect(zh.lookup(key), key).toBeDefined();
    expect(en.lookup(key), key).toBeDefined();
    expect(JSON.stringify(en.lookup(key))).not.toMatch(/\p{Script=Han}/u);
  }
  for (const key of ['zhuge:lot.384', 'temple_lots:ssgw.lot_92'] as const) {
    expect(zh.lookup(key)?.editionTextStatus).toBe('external_edition_adapter_required');
    expect(zh.lookup(key)?.classicalExcerpt).toBeUndefined();
    expect(en.lookup(key)?.readingFramework).toBeDefined();
  }
  expect(zh.lookup('bone_weight:verse.21')?.editionTextStatus).toBe('witness_omission');
  expect((await loadExtendedCanonZhEntry('bone_weight:verse.39'))?.classicalExcerpt).toBe(
    '此命終身運不窮，勞勞作事盡皆空，苦心竭力成家計，到得那時在夢中。',
  );
  expect((await loadExtendedCanonEnEntry('bone_weight:verse.39'))?.summaryEn).toContain(
    'Repeated effort',
  );
});

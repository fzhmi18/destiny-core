import { expect, it } from 'vitest';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import { indexPrintedTaiyiCase, matchCasesByDiscreteTokens } from '@destiny-core/rag-cases';

it('provides matching bilingual count, pattern, spirit and general lookup keys', () => {
  const zh = createCanonZhLoader(),
    en = createCanonEnLoader();
  const keys = zh.keys().filter((key) => key.startsWith('taiyi:'));
  expect(keys.length).toBeGreaterThanOrEqual(40);
  for (const key of keys) expect(en.lookup(key)).toBeDefined();
  expect(zh.lookup('taiyi:pattern.tixie')?.interpretationStatus).toBe('pending_collation');
  expect(zh.lookup('taiyi:general.feifu')?.modernSummaryZh).toContain('三十六');
});
it('indexes original printed facts without laundering their recorded disagreements', () => {
  const item = indexPrintedTaiyiCase({
    caseId: 'taiyi:printed:39',
    canonSourceId: 'taiyi_jinjing_shijing',
    sourceSection: 'Siku v3 yang bureau 39',
    sourceUrl: 'https://zh.wikisource.org/w/index.php?oldid=773933',
    rights: 'public_domain_original_numeric_facts_only',
    collationStatus: 'transcription_reference_not_facsimile_collated',
    bureau: 39,
    dun: 'yang',
    facts: { hostCount: 25, taiyiPalace: 6 },
    disagreement: { formulaHost: 35, status: 'pending_facsimile_collation' },
  });
  expect(item.provenance.facts.hostCount).toBe(25);
  expect(item.provenance.disagreement?.formulaHost).toBe(35);
  expect(matchCasesByDiscreteTokens(['taiyi:bureau:39', 'taiyi:dun:yang'], [item])).toHaveLength(1);
  expect(() =>
    indexPrintedTaiyiCase({ ...item.provenance, facts: { invalid: Infinity } }),
  ).toThrow();
});

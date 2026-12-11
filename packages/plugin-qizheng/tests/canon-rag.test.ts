import { expect, it } from 'vitest';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import { indexPrintedQizhengCase, matchCasesByDiscreteTokens } from '@destiny-core/rag-cases';
import type { PrintedQizhengCase } from '@destiny-core/rag-cases';
import seed from '../../rag-cases/data/qizheng-printed-example.json';
it('provides matching bilingual transformation and landing index keys with honest interpretation status', () => {
  const zh = createCanonZhLoader(),
    en = createCanonEnLoader();
  const keys = zh.keys().filter((k) => k.startsWith('qizheng:'));
  expect(keys.length).toBe(552);
  expect(
    en
      .keys()
      .filter((k) => k.startsWith('qizheng:'))
      .sort(),
  ).toEqual([...keys].sort());
  expect(zh.lookup('qizheng:huayao.0.tianlu')?.interpretationStatus).toBe('source_verified');
  expect(zh.lookup('qizheng:mansion.sun.shi')?.interpretationStatus).toBe('pending_collation');
  expect(en.lookup('qizheng:placement.sun.life')?.termEn).toContain('sun');
});
it('indexes a public-domain printed chart fragment without manufacturing a birth instant or outcomes', () => {
  const item = indexPrintedQizhengCase(seed as PrintedQizhengCase);
  expect(item.signature.discreteTokens).toContain('qizheng:printed:sun:mansion:shi');
  expect(item.verdictClauseKeys).toEqual([]);
  expect(item.provenance.calibrationStatus).toBe('pending_collation');
  expect(matchCasesByDiscreteTokens(item.signature.discreteTokens, [item])[0]?.jaccardScore).toBe(
    1,
  );
  expect(indexPrintedQizhengCase(seed as PrintedQizhengCase)).toEqual(item);
});

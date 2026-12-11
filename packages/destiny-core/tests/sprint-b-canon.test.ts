import { expect, it } from 'vitest';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import type { ClauseKey } from '../src/types/index.js';

it('resolves all Sprint B matrix and policy keys in both languages', () => {
  const keys: ClauseKey[] = [];
  for (let h = 0; h < 10; h++) for (let e = 0; e < 10; e++) keys.push(`qimen:stem.${h}_${e}`);
  for (let m = 1; m <= 9; m++) for (let w = 1; w <= 9; w++) keys.push(`fengshui:pair.${m}_${w}`);
  for (const star of [
    'sun',
    'moon',
    'jupiter',
    'mars',
    'saturn',
    'venus',
    'mercury',
    'rahu',
    'ketu',
    'yuebei',
    'ziqi',
  ])
    for (const state of ['shengdian', 'rumiao', 'wang', 'xi', 'le', 'xian'])
      keys.push(`qizheng:dignity.${star}.${state}`);
  keys.push(
    'qimen:calendar.zhirun',
    'qimen:plate.feipan',
    'qizheng:baseline.mansions',
    'qizheng:baseline.ziqi',
    'qizheng:limits.project',
    'taiyi:epoch.day',
    'taiyi:strategy.classical_advantage',
    'taiyi:huayao.year_stem',
  );
  const zh = createCanonZhLoader(),
    en = createCanonEnLoader();
  for (const key of keys) {
    expect(zh.lookup(key)?.modernSummaryZh, key).toBeTruthy();
    expect(en.lookup(key)?.summaryEn, key).toBeTruthy();
    expect(zh.lookup(key)?.interpretationStatus).not.toBe('pending_collation');
    expect(en.lookup(key)?.interpretationStatus).not.toBe('pending_collation');
  }
});

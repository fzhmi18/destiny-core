import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import { evaluateZhuge, type KangxiStrokeAdapter } from '../src/systems/zhuge/index.js';

const time = resolveCanonicalTimeContext({
  localIso: '2024-02-10T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31,
  longitudeDeg: 120,
  useTrueSolarTime: false,
});
// Synthetic counts test arithmetic; this fixture is not a published dictionary.
const adapter: KangxiStrokeAdapter = {
  id: 'synthetic',
  version: '1',
  source: {
    url: 'https://example.org/test-fixture',
    edition: 'synthetic arithmetic fixture',
    license: 'original_synthesis',
    collationNote: 'Not a dictionary or ancient quotation.',
  },
  lookup: (character) => ({ 天: 10, 地: 20, 人: 30 })[character],
};
it('maps 000 to 384 and returns dictionary provenance without consuming randomness', () => {
  const result = evaluateZhuge({ time, characters: '天地人', adapter });
  expect(result.digits).toEqual([0, 0, 0]);
  expect(result.intermediateNumber).toBe(0);
  expect(result.lotNumber).toBe(384);
  expect(result.samplingRecords).toEqual([]);
  expect(result.dictionary.source).toEqual(adapter.source);
});
it('covers all three-digit intermediate numbers and exact modulo boundaries', () => {
  for (let n = 0; n < 1000; n++) {
    const counts = String(n).padStart(3, '0').split('').map(Number);
    const dictionary = { ...adapter, lookup: (c: string) => counts['天地人'.indexOf(c)] || 10 };
    const result = evaluateZhuge({ time, characters: '天地人', adapter: dictionary });
    expect(result.intermediateNumber).toBe(n);
    expect(result.lotNumber).toBe(n % 384 || 384);
  }
});
it('rejects missing characters, non-Han, wrong lengths and corrupt counts explicitly', () => {
  const check = (characters: string, code: string, dictionary = adapter) => {
    expect(() => evaluateZhuge({ time, characters, adapter: dictionary })).toThrowError(
      expect.objectContaining({ code }),
    );
  };
  check('天地', 'ERR_ZHUGE_CHARACTER_COUNT');
  check('天A人', 'ERR_ZHUGE_NON_HAN');
  check('天地山', 'ERR_KANGXI_MISSING_CHARACTER');
  check('天地人', 'ERR_KANGXI_INVALID_STROKES', { ...adapter, lookup: () => 0 });
  check('天地人', 'ERR_INVALID_PROVENANCE', { ...adapter, version: '' });
});

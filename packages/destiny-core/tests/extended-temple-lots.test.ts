import { expect, it } from 'vitest';
import { loadTempleLotEditionText } from '../src/systems/temple-lots/index.js';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import { createTempleLotsEngine, evaluateTempleLots } from '../src/systems/temple-lots/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '2024-02-10T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31,
  longitudeDeg: 120,
});
it('loads a traced external edition separately from casting', async () => {
  const result = evaluateTempleLots({ time, templeId: 'ssgw', manualLot: 92 });
  const edition = {
    id: 'fixture',
    version: '1',
    sourceUrl: 'https://example.org/fixture',
    license: 'original_synthesis',
    collationNote: 'Synthetic fixture, not an ancient poem.',
  };
  const adapter = {
    edition,
    lookup: async (temple: string, lot: number) => {
      expect([temple, lot]).toEqual(['ssgw', 92]);
      return {
        title: 'Synthetic fixture',
        poem: 'Original test prose.',
        interpretations: { reflection: 'Compare evidence.' },
      };
    },
  };
  expect(await loadTempleLotEditionText(result, adapter)).toMatchObject({
    editionTextStatus: 'external_edition_text_loaded',
    edition,
    locator: { templeId: 'ssgw', lotNumber: 92 },
  });
  expect(result.samplingRecords).toEqual([]);
  await expect(
    loadTempleLotEditionText(result, { edition, lookup: async () => undefined }),
  ).rejects.toMatchObject({ code: 'ERR_MISSING_EVIDENCE' });
});
it('locates every SSGW lot and has no random consumption in manual mode', () => {
  for (let lot = 1; lot <= 92; lot++) {
    const result = evaluateTempleLots({ time, templeId: 'ssgw', manualLot: lot });
    expect(result.clauseKey).toBe(`temple_lots:ssgw.lot_${String(lot).padStart(2, '0')}`);
    expect(result.lotNumber).toBe(lot);
    expect(result.samplingRecords).toEqual([]);
    expect(result.asOfUtcMs).toBe(time.utcEpochMs);
    expect(result.editionTextStatus).toBe('external_edition_adapter_required');
  }
});
it('replays exactly one actual sample including endpoints', () => {
  const seeded = evaluateTempleLots({ time, templeId: 'ssgw', seed: 'temple' });
  expect(seeded.samplingRecords).toHaveLength(1);
  expect(
    evaluateTempleLots({
      time,
      templeId: 'ssgw',
      samples: seeded.samplingRecords.map((r) => r.value),
    }),
  ).toEqual(seeded);
  expect(evaluateTempleLots({ time, templeId: 'ssgw', samples: [0] }).lotNumber).toBe(1);
  expect(
    evaluateTempleLots({ time, templeId: 'ssgw', samples: [1 - Number.EPSILON] }).lotNumber,
  ).toBe(92);
});
it('isolates registries, snapshots configs, rejects duplicates and invalid inputs', () => {
  const engine = createTempleLotsEngine();
  const config = { id: 'test', minLot: 3, maxLot: 3, ruleVersion: 'test.v1' };
  engine.register(config);
  config.maxLot = 10;
  expect(engine.evaluate({ time, templeId: 'test', samples: [0.5] }).lotNumber).toBe(3);
  expect(engine.evaluate({ time, templeId: 'test', samples: [0.5] }).samplingRecords).toHaveLength(
    1,
  );
  expect(() => engine.register(config)).toThrow();
  expect(() => createTempleLotsEngine().evaluate({ time, templeId: 'test', seed: 'x' })).toThrow();
  for (const manualLot of [0, 93, NaN, 1.5]) {
    expect(() => evaluateTempleLots({ time, templeId: 'ssgw', manualLot })).toThrowError(
      expect.objectContaining({ code: 'ERR_OUT_OF_RANGE' }),
    );
  }
  expect(() => evaluateTempleLots({ time, templeId: 'ssgw', samples: [] })).toThrowError(
    expect.objectContaining({ code: 'ERR_SAMPLE_COUNT' }),
  );
  expect(() => evaluateTempleLots({ time, templeId: 'ssgw', samples: [NaN] })).toThrowError(
    expect.objectContaining({ code: 'ERR_INVALID_SAMPLE' }),
  );
});

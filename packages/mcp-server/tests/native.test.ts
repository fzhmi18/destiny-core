import { expect, it } from 'vitest';
import { ToolHandlers } from '../src/core/handlers.js';
const time = {
  localIso: '2024-02-10T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31,
  longitudeDeg: 120,
};
it('exposes Part 2 casting and preserves edition limitations in the MCP envelope', () => {
  const h = new ToolHandlers();
  const r = h.handle('destiny_evaluate_native', {
    time,
    system: 'temple_lots',
    input: { templeId: 'ssgw', samples: [0.9999] },
  });
  expect(r).toMatchObject({
    ok: true,
    data: { lotNumber: 92, clauseKey: 'temple_lots:ssgw.lot_92' },
    observabilityLimitations: expect.arrayContaining([
      expect.objectContaining({ code: 'EXTERNAL_EDITION_ADAPTER_REQUIRED' }),
    ]),
  });
  expect(
    h.handle('destiny_evaluate_native', {
      time,
      system: 'kongming',
      input: { manualBits: [1, 1, 1, 1, 1] },
    }),
  ).toMatchObject({ ok: true, data: { guaNumber: 1 } });
  expect(
    h.handle('destiny_evaluate_native', { time, system: 'bone_weight', input: { gender: 'male' } }),
  ).toMatchObject({ ok: true });
});
it('requires a traced explicit stroke dictionary and reports missing glyphs', () => {
  const h = new ToolHandlers();
  const dictionary = {
    id: 'fixture',
    version: '1',
    source: {
      url: 'https://example.org/fixture',
      edition: 'synthetic',
      license: 'original_synthesis',
      collationNote: 'Synthetic values for arithmetic only.',
    },
    entries: { 天: 4, 地: 6, 人: 2 },
  };
  expect(
    h.handle('destiny_evaluate_native', {
      time,
      system: 'zhuge',
      input: { characters: '天地人', dictionary },
    }),
  ).toMatchObject({ ok: true, data: { intermediateNumber: 462, lotNumber: 78 } });
  expect(
    h.handle('destiny_evaluate_native', {
      time,
      system: 'zhuge',
      input: { characters: '天地山', dictionary },
    }),
  ).toMatchObject({ ok: false, error: { code: 'ERR_KANGXI_MISSING_CHARACTER' } });
});

import { required } from '../src/checked.js';
import { expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from 'destiny-core/kernel';
import { buildQizhengChart, arrangeHuayao } from '../src/chart.js';
import { DEFAULT_QIZHENG_PROFILE } from '../src/profile.js';
import { locateMansion } from '../src/mansions.js';
import { MANSIONS_28 } from 'destiny-core/primitives';
const table = {
  registryId: 'test:geometry',
  source: 'synthetic, not historical',
  calibrationStatus: 'custom' as const,
  coordinateFrame: 'tropical_ecliptic_of_date' as const,
  boundaries: MANSIONS_28.map((m, i) => ({
    code: m.code,
    startArcseconds: Math.floor((i * 1296000) / 28),
  })),
};
export const testTime = {
  localIso: '2024-08-12T10:30:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
};
it.each(MANSIONS_28.map((m, i) => [m.code, i] as const))(
  'includes the left boundary of %s',
  (_, i) => {
    expect(locateMansion(required(table.boundaries[i]).startArcseconds / 3600, table).index).toBe(
      i,
    );
  },
);
it.each(MANSIONS_28.map((m, i) => [m.code, i] as const))(
  'excludes the right boundary of %s',
  (_, i) => {
    const next = (i + 1) % 28;
    expect(
      locateMansion(required(table.boundaries[next]).startArcseconds / 3600, table).index,
    ).toBe(next);
  },
);
it('arranges all default stars and preserves full custom geometry', () => {
  const t = resolveCanonicalTimeContext(testTime),
    c = buildQizhengChart(t, DEFAULT_QIZHENG_PROFILE);
  expect(c.stars).toHaveLength(11);
  expect(c.stars.filter((s) => s.available)).toHaveLength(11);
  expect(c.degreeRuler).toBeTruthy();
  expect(required(c.stars.find((s) => s.star === 'ziqi')).longitudeDeg).toBeTypeOf('number');
  expect(c.dayBirth).toBe(t.diurnal.sunAltitudeDeg >= 0);
  const full = buildQizhengChart(t, {
    ...DEFAULT_QIZHENG_PROFILE,
    mansionRegistry: table,
    ziqiEpochPolicy: 'custom_epoch',
    ziqiEpoch: {
      anchorUtcIso: '2000-01-01T12:00:00Z',
      anchorLongitudeDeg: 0,
      periodDays: 10227,
      source: 'test epoch',
      calibrationStatus: 'custom',
    },
  });
  expect(
    full.stars.every((s) => s.longitudeDeg !== null && s.longitudeDeg >= 0 && s.longitudeDeg < 360),
  ).toBe(true);
  expect(full.pendingCollation).toEqual([]);
  expect(new Set(full.palaces.map((p) => p.signIndex)).size).toBe(12);
});
it('matches the supplied Jia and Gui transformation rows independently', () => {
  expect(arrangeHuayao(0, DEFAULT_QIZHENG_PROFILE).map((x) => x.star)).toEqual([
    'mars',
    'yuebei',
    'jupiter',
    'venus',
    'saturn',
    'moon',
    'mercury',
    'ziqi',
    'ketu',
    'rahu',
  ]);
  expect(required(arrangeHuayao(9, DEFAULT_QIZHENG_PROFILE)[0]).star).toBe('rahu');
});

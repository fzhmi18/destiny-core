import { required } from '../src/checked.js';
import { expect, it } from 'vitest';
import { Body, EclipticGeoMoon, MassProduct, MakeTime } from 'astronomy-engine';
import {
  lunarMeanPoints,
  lunarOsculatingPoints,
  computeZiqiLongitude,
  qizhengPosition,
} from '../src/astronomy.js';
import { DEFAULT_QIZHENG_PROFILE } from '../src/profile.js';
import { shortestAngularSeparationDeg } from 'destiny-core/primitives';

it('uses engine lunar state and physical mass products for osculating orbit', () => {
  const p = lunarOsculatingPoints(Date.UTC(2024, 0, 1));
  expect(p.muAu3PerDay2).toBe(MassProduct(Body.Earth) + MassProduct(Body.Moon));
  expect(p.eccentricity).toBeGreaterThan(0.01);
  expect(p.eccentricity).toBeLessThan(0.1);
});
it('the mean node polynomial at TT J2000 matches the independent analytical intercept', () => {
  const t = MakeTime(new Date(Date.UTC(2000, 0, 1, 12)));
  expect(Math.abs(lunarMeanPoints(t.date.getTime()).nodeDeg - 125.04)).toBeLessThan(0.02);
});
it('computes explicit Ziqi anchor, quarter cycle, whole cycle and negative time', () => {
  const e = {
    anchorUtcIso: '2000-01-01T12:00:00.000Z',
    anchorLongitudeDeg: 350,
    periodDays: 10227,
    source: 'analytical test epoch',
    calibrationStatus: 'custom' as const,
  };
  const start = Date.parse(e.anchorUtcIso),
    day = 86400000;
  expect(computeZiqiLongitude(start, e)).toBe(350);
  expect(computeZiqiLongitude(start + (e.periodDays * day) / 4, e)).toBe(80);
  expect(computeZiqiLongitude(start - (e.periodDays * day) / 4, e)).toBe(260);
  expect(computeZiqiLongitude(start + e.periodDays * day, e)).toBe(350);
  expect(() => computeZiqiLongitude(start, { ...e, periodDays: 0 })).toThrow();
});
// Independent astronomical identities; these are not historical golden charts.
it.each(Array.from({ length: 24 }, (_, i) => i))(
  'keeps ascending and descending nodes antipodal at sample %i',
  (i) => {
    const utc = Date.UTC(2000 + i, 4, 12),
      p = DEFAULT_QIZHENG_PROFILE;
    const a = qizhengPosition('rahu', utc, p),
      b = qizhengPosition('ketu', utc, p);
    expect(
      shortestAngularSeparationDeg(required(a.longitudeDeg), required(b.longitudeDeg)),
    ).toBeCloseTo(180, 9);
    expect(a.speedDegPerDay).toBeCloseTo(required(b.speedDegPerDay), 8);
  },
);
it('the instantaneous node agrees with lunar longitude at an independently searched crossing', async () => {
  const { SearchMoonNode } = await import('astronomy-engine');
  const event = SearchMoonNode(new Date('2024-01-01T00:00:00Z'));
  const moon = EclipticGeoMoon(event.time),
    node = lunarOsculatingPoints(event.time.date.getTime());
  expect(
    Math.min(
      shortestAngularSeparationDeg(moon.lon, node.nodeDeg),
      shortestAngularSeparationDeg(moon.lon, node.nodeDeg + 180),
    ),
  ).toBeLessThan(0.02);
});

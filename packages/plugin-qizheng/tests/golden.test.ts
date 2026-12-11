import { required } from '../src/checked.js';
import { expect, it } from 'vitest';
import fixtures from '../../destiny-core/tests/fixtures/astrology-80.json';
import { qizhengPosition } from '../src/astronomy.js';
import { DEFAULT_QIZHENG_PROFILE } from '../src/profile.js';
import { shortestAngularSeparationDeg } from 'destiny-core/primitives';
// Reuse frozen independent astronomical reference values; never generate expected values from this plugin.
for (const f of fixtures.cases)
  it(`independent seven-body reference ${new Date(f.utcMs).toISOString()}`, () => {
    for (const star of ['sun', 'moon', 'jupiter', 'mars', 'saturn', 'venus', 'mercury'] as const) {
      const actual = required(qizhengPosition(star, f.utcMs, DEFAULT_QIZHENG_PROFILE).longitudeDeg);
      expect(
        shortestAngularSeparationDeg(actual, f.longitudeDegrees[star]) * 3600,
        star,
      ).toBeLessThan(fixtures.toleranceArcseconds);
    }
  });

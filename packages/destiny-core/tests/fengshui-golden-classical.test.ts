import { describe, expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import {
  evaluateFengshui,
  evaluateXuankongPair,
  starTimeliness,
} from '../src/systems/fengshui/index.js';

function makeTime(localIso: string) {
  return resolveCanonicalTimeContext({
    localIso,
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.23,
    longitudeDeg: 121.47,
    useTrueSolarTime: false,
  });
}

const PERIOD_DATES: Readonly<Record<number, string>> = {
  7: '1990-06-01T12:00:00',
  8: '2010-06-01T12:00:00',
  9: '2026-06-01T12:00:00',
};

describe('Xuankong Fengshui Independent Classical Golden Suite (72 Cases)', () => {
  // 24 Cases: Sitting-Mountain x Period verifying all 4 Classic Formations + facing mountain opposition
  // 24 mountains start at Ren (337.5-352.5, center 345), Zi (352.5-7.5, center 0), Gui (7.5-22.5, center 15), ...
  const FORMATION_CASES: readonly (readonly [number, number, string, string])[] = [
    // Period 8 (2004-2023)
    [8, 0, 'zi', 'wu'],
    [8, 15, 'gui', 'ding'],
    [8, 30, 'chou', 'wei'],
    [8, 45, 'gen', 'kun'],
    [8, 60, 'yin', 'shen'],
    [8, 75, 'jia', 'geng'],
    [8, 90, 'mao', 'you'],
    [8, 105, 'yi', 'xin'],
    [8, 120, 'chen', 'xu'],
    [8, 135, 'xun', 'qian'],
    [8, 150, 'si', 'hai'],
    [8, 165, 'bing', 'ren'],
    // Period 9 (2024-2043)
    [9, 0, 'zi', 'wu'],
    [9, 30, 'chou', 'wei'],
    [9, 45, 'gen', 'kun'],
    [9, 60, 'yin', 'shen'],
    [9, 90, 'mao', 'you'],
    [9, 120, 'chen', 'xu'],
    [9, 135, 'xun', 'qian'],
    [9, 180, 'wu', 'zi'],
    [9, 210, 'wei', 'chou'],
    [9, 225, 'kun', 'gen'],
    [9, 270, 'you', 'mao'],
    [9, 315, 'qian', 'xun'],
  ];

  it.each(FORMATION_CASES)(
    'Period %i sitting %i deg (%s -> %s) resolves classical formation and 9-palace star conservation',
    (period, deg, expectedSitting, expectedFacing) => {
      const res = evaluateFengshui({
        completionTime: makeTime(PERIOD_DATES[period] as string),
        sittingDegrees: deg,
      });
      expect(res.period).toBe(period);
      expect(res.sittingMountain).toBe(expectedSitting);
      expect(res.facingMountain).toBe(expectedFacing);
      expect(res.chartApplicability).toBe('applicable');
      expect(res.formation).toBeTruthy();
      expect(new Set(res.palaces.map((p) => p.mountain)).size).toBe(9);
      expect(new Set(res.palaces.map((p) => p.water)).size).toBe(9);
    },
  );

  it('verifies all four classical Xuankong formations appear across Period 8 & Period 9 mountains', () => {
    const formations = new Set<string>();
    for (const period of [7, 8, 9] as const) {
      for (let deg = 0; deg < 360; deg += 15) {
        const res = evaluateFengshui({
          completionTime: makeTime(PERIOD_DATES[period] as string),
          sittingDegrees: deg,
        });
        if (res.formation) formations.add(res.formation);
      }
    }
    expect(formations.size).toBeGreaterThanOrEqual(4);
  });

  // 12 Cases: Jianxiang / Replacement Star (|offset| >= 3 deg) vs Zhengxiang (|offset| < 3 deg) & Void lines
  const JIANXIANG_CASES: readonly (readonly [number, 'applicable' | 'xiagua_preview_only', boolean])[] = [
    [0.0, 'applicable', false],
    [2.5, 'applicable', false],
    [3.5, 'xiagua_preview_only', false],
    [6.5, 'xiagua_preview_only', false],
    [22.4, 'xiagua_preview_only', true],
    [22.6, 'xiagua_preview_only', true],
    [67.5, 'xiagua_preview_only', true],
    [90.0, 'applicable', false],
    [94.0, 'xiagua_preview_only', false],
    [112.5, 'xiagua_preview_only', true],
    [180.0, 'applicable', false],
    [184.5, 'xiagua_preview_only', false],
  ];

  it.each(JIANXIANG_CASES)(
    'compass bearing %f deg -> applicability=%s, majorVoid=%s',
    (deg, expectedApp, expectMajorVoid) => {
      const res = evaluateFengshui({
        completionTime: makeTime('2026-06-01T12:00:00'),
        sittingDegrees: deg,
      });
      expect(res.chartApplicability).toBe(expectedApp);
      if (expectedApp === 'xiagua_preview_only') {
        expect(res.formation).toBeNull();
      }
      expect(res.warnings.includes('major_void_line')).toBe(expectMajorVoid);
    },
  );

  // 36 Cases: 12 classic 81-star pairs x 3 observation periods verifying timeliness & polarity reversal
  const PAIR_REVERSAL_CASES: readonly (readonly [number, number, number, string, string])[] = [
    // [mountain, water, period, expectedMountainTimeliness, expectedPolarity]
    [9, 9, 9, 'current', 'favorable'],
    [9, 9, 8, 'next', 'favorable'],
    [9, 9, 1, 'retired', 'adverse'],
    [8, 8, 8, 'current', 'favorable'],
    [8, 8, 7, 'next', 'favorable'],
    [8, 8, 9, 'retired', 'adverse'],
    [1, 1, 1, 'current', 'favorable'],
    [1, 1, 9, 'next', 'favorable'],
    [1, 1, 2, 'retired', 'adverse'],
    [1, 6, 1, 'current', 'mixed'],
    [1, 6, 6, 'retired', 'mixed'],
    [1, 6, 9, 'next', 'mixed'],
    [1, 4, 1, 'current', 'mixed'],
    [1, 4, 4, 'retired', 'mixed'],
    [1, 4, 9, 'next', 'mixed'],
    [2, 5, 2, 'current', 'mixed'],
    [2, 5, 8, 'retired', 'adverse'],
    [2, 5, 9, 'future', 'mixed'],
    [5, 2, 5, 'current', 'mixed'],
    [5, 2, 8, 'retired', 'adverse'],
    [5, 2, 9, 'retired', 'mixed'],
    [3, 7, 3, 'current', 'mixed'],
    [3, 7, 7, 'retired', 'mixed'],
    [3, 7, 9, 'retired', 'adverse'],
    [6, 8, 6, 'current', 'favorable'],
    [6, 8, 8, 'retired', 'mixed'],
    [6, 8, 9, 'retired', 'adverse'],
    [7, 9, 7, 'current', 'favorable'],
    [7, 9, 9, 'retired', 'mixed'],
    [7, 9, 8, 'retired', 'mixed'],
    [4, 9, 4, 'current', 'mixed'],
    [4, 9, 9, 'retired', 'mixed'],
    [4, 9, 8, 'retired', 'mixed'],
    [8, 9, 8, 'current', 'favorable'],
    [8, 9, 9, 'retired', 'mixed'],
    [8, 9, 1, 'retired', 'adverse'],
  ];

  it.each(PAIR_REVERSAL_CASES)(
    'pair (%i, %i) in Period %i -> mountainTimeliness=%s, polarity=%s',
    (m, w, period, expTimeliness, expPolarity) => {
      expect(starTimeliness(m, period)).toBe(expTimeliness);
      const pair = evaluateXuankongPair(m, w, period);
      expect(pair.mountainTimeliness).toBe(expTimeliness);
      expect(pair.polarity).toBe(expPolarity);
      expect(pair.clauseKey).toBe(`fengshui:pair.${m}_${w}`);
    },
  );
});

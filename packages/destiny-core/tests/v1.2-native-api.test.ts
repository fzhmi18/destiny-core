import { describe, expect, it } from 'vitest';
import { resolveCanonicalTimeContext } from '../src/kernel/index.js';
import {
  resolveMansion27ForBirth,
  evaluateMansion27Relation,
} from '../src/systems/mansion27/index.js';
import {
  evaluateBazhaiPersonalDirections,
  evaluateFengshui,
  lifeGua,
} from '../src/systems/fengshui/index.js';
const time = resolveCanonicalTimeContext({
  localIso: '1990-06-15T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
});
describe('v1.2 native APIs', () => {
  it('anchors every lunar full moon and traverses all valid days', () => {
    const anchors = [25, 0, 2, 4, 6, 8, 11, 14, 16, 18, 21, 23];
    for (let month = 1; month <= 12; month++)
      for (let day = 1; day <= 30; day++) {
        const result = resolveMansion27ForBirth({
          ...time,
          lunarDate: {
            ...time.lunarDate,
            lunarMonth: month,
            lunarDay: day,
            lunarMonthDayCount: 30,
          },
        });
        expect(result.index27).toBe(((anchors[month - 1] ?? 0) + day + 12) % 27);
        expect(result.provenance[0]?.inputs.lunarDay).toBe(day);
      }
  });
  it('matches the classical second month fifth day Bi example', () => {
    expect(
      resolveMansion27ForBirth({
        ...time,
        lunarDate: { ...time.lunarDate, lunarMonth: 2, lunarDay: 5 },
      }).code,
    ).toBe('bi_west');
  });
  it('conserves all 729 reciprocal ring pairs', () => {
    for (let l = 0; l < 27; l++) {
      const counts: Record<string, number> = {};
      for (let r = 0; r < 27; r++) {
        const a = evaluateMansion27Relation(l, r),
          b = evaluateMansion27Relation(r, l);
        expect((a.distance + b.distance) % 27).toBe(0);
        expect(a.relation).toBe(b.relation);
        expect(a.range).toBe(b.range);
        expect(a.leftToRight).toBe(b.rightToLeft);
        counts[a.relation] = (counts[a.relation] ?? 0) + 1;
      }
      expect(counts).toEqual({
        ming: 1,
        yetai: 2,
        rongqin: 6,
        youshuai: 6,
        anhuai: 6,
        weicheng: 6,
      });
    }
    expect(evaluateMansion27Relation(17, 18).leftToRight).toBe('rong');
    expect(evaluateMansion27Relation(0, 9).leftToRight).toBe('ye');
    expect(() => evaluateMansion27Relation(27, 0)).toThrow();
  });
  it('covers every birth year and both genders with four good and four bad directions', () => {
    for (let year = 1800; year <= 2399; year++)
      for (const gender of ['male', 'female'] as const) {
        const result = evaluateBazhaiPersonalDirections({ birthYear: year, gender });
        expect(result.gua).toBe(lifeGua(year, gender).gua);
        expect(result.auspiciousDirections).toHaveLength(4);
        expect(result.inauspiciousDirections).toHaveLength(4);
        expect(new Set(result.directions.map((d) => d.direction)).size).toBe(8);
      }
  });
  it('matches Fengshui resident stars without requiring a house', () => {
    const chart = evaluateFengshui({
      completionTime: time,
      sittingDegrees: 0,
      resident: { birthTime: time, gender: 'male' },
    });
    const personal = evaluateBazhaiPersonalDirections({ birthYear: 1990, gender: 'male' });
    expect(personal.gua).toBe(chart.resident?.gua);
    for (const d of personal.directions)
      expect(d.star).toBe(chart.bazhai.find((p) => p.gua === d.gua)?.residentStar);
    expect(personal.directions.find((d) => d.direction === 'N')?.star).toBe('fuwei');
  });
});

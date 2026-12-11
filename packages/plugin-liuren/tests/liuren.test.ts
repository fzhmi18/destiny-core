import { describe, expect, it } from 'vitest';
import { buildLiurenChart, DEFAULT_LIUREN_PROFILE, LiurenRuleProfileSchema } from '../src/index.js';
import { STEM_PALACES } from '../src/registries/foundation.registry.js';

describe('Liuren independent chart kernel', () => {
  it('validates every explicit school policy and rejects unknown switches', () => {
    expect(LiurenRuleProfileSchema.parse({})).toEqual(DEFAULT_LIUREN_PROFILE);
    expect(() => LiurenRuleProfileSchema.parse({ shehaiPolicy: 'guess' })).toThrow();
    expect(() => LiurenRuleProfileSchema.parse({ hiddenPolicy: true })).toThrow();
  });

  it('uses the classical Jia-Zi fuyin punishment sequence', () => {
    const chart = buildLiurenChart(0, 0, DEFAULT_LIUREN_PROFILE);
    expect(chart.transmission.method).toBe('fuyin');
    expect(chart.transmission.branches).toEqual([2, 5, 8]);
    expect(chart.lessons.map((l) => l.upper)).toEqual([2, 2, 0, 0]);
  });

  it('matches Daquan vol.7 Ding-Mao Hai-on-Chou: five harms after departure', () => {
    const c = buildLiurenChart(3, 10, DEFAULT_LIUREN_PROFILE);
    expect(c.transmission.method).toBe('shehai');
    expect(c.transmission.branches).toEqual([11, 9, 7]);
    expect(c.transmission.shehai.find((s) => s.upper === 11)?.depth).toBe(5);
    expect(c.transmission.shehai.find((s) => s.upper === 1)?.depth).toBe(1);
    const direct = buildLiurenChart(3, 10, {
      ...DEFAULT_LIUREN_PROFILE,
      shehaiPolicy: 'mengzhongji_direct',
    });
    expect(direct.transmission.branches[0]).toBe(1);
    expect(c.transmission.branches[0]).not.toBe(direct.transmission.branches[0]);
  });

  it('rejects invalid sexagenary indices and offsets', () => {
    for (const n of [-1, 60, 0.5, NaN]) {
      expect(() => buildLiurenChart(n, 0, DEFAULT_LIUREN_PROFILE)).toThrow();
    }
    expect(() => buildLiurenChart(0, 12, DEFAULT_LIUREN_PROFILE)).toThrow();
  });
  it('stops harm counting on arrival at home: Daquan Jia-Wu Chen and Shen each cross one harm', () => {
    const c = buildLiurenChart(30, 2, DEFAULT_LIUREN_PROFILE);
    expect(c.transmission.method).toBe('shehai');
    expect(c.transmission.shehai.find((s) => s.upper === 4)?.depth).toBe(1);
    expect(c.transmission.shehai.find((s) => s.upper === 8)?.depth).toBe(1);
    expect(c.transmission.branches).toEqual([4, 6, 8]);
  });

  for (const policy of ['depth_then_mengzhongji', 'mengzhongji_direct'] as const) {
    it(`exhausts all 720 standard charts: ${policy}`, () => {
      const counts = new Map<string, number>();
      for (let day = 0; day < 60; day++)
        for (let offset = 0; offset < 12; offset++) {
          const c = buildLiurenChart(day, offset, {
            ...DEFAULT_LIUREN_PROFILE,
            shehaiPolicy: policy,
          });
          counts.set(c.transmission.method, (counts.get(c.transmission.method) ?? 0) + 1);
          expect(new Set(c.heaven).size).toBe(12);
          expect(new Set(c.earth).size).toBe(12);
          expect(c.stemPalace).toBe(STEM_PALACES[day % 10]);
          expect(c.transmission.branches).toHaveLength(3);
          expect(
            c.transmission.branches.every((b) => Number.isInteger(b) && b >= 0 && b < 12),
          ).toBe(true);
          for (let b = 0; b < 12; b++) expect(c.earth[c.heaven[b] as number]).toBe(b);
          for (const s of c.transmission.shehai) {
            expect(s.steps[0]?.palace).toBe(s.fromPalace);
            expect(s.steps.at(-1)?.palace).toBe(s.upper);
            expect(s.depth).toBe(s.steps.reduce((n, step) => n + step.harmCount, 0));
          }
        }
      expect([...counts.values()].reduce((a, b) => a + b, 0)).toBe(720);
      expect([...counts.keys()].sort()).toEqual([
        'bazhuan',
        'bieze',
        'biyong',
        'fanyin',
        'fuyin',
        'maoxing',
        'shehai',
        'yaoke',
        'zeike',
      ]);
      expect(counts.get('fuyin')).toBe(60);
      expect(counts.get('fanyin')).toBe(60);
    });
  }
});

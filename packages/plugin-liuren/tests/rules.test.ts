import { required } from '../../destiny-core/src/primitives/checked.js';
import { describe, expect, it } from 'vitest';
import { createCanonZhLoader } from '@destiny-core/canon-zh';
import { createCanonEnLoader } from '@destiny-core/canon-en';
import {
  annualLife,
  arrangeGenerals,
  buildLiurenChart,
  calculateSpirits,
  decorateBranches,
  DEFAULT_LIUREN_PROFILE,
  evaluateLiurenRules,
  evaluatePredicate,
  BIFA_REGISTRY,
  LIUREN_PATTERN_REGISTRY,
} from '../src/index.js';
import type { LiurenFoundation } from '../src/index.js';

function foundation(
  day: number,
  offset: number,
  isDaytime = true,
  monthBranch = 2,
): LiurenFoundation {
  const chart = buildLiurenChart(day, offset, DEFAULT_LIUREN_PROFILE);
  const generals = arrangeGenerals(chart, isDaytime);
  return {
    chart,
    generals,
    branches: decorateBranches(chart, generals),
    life: null,
    spirits: calculateSpirits(chart, monthBranch, 0),
    casting: {
      kind: 'clock',
      hourBranch: 0,
      clockHour: 0,
      monthGeneral: offset,
      isDaytime,
      seedFingerprint: null,
      solarLongitudeDeg: 300,
      polarStatus: 'normal',
    },
  };
}
const hits = (day: number, offset: number) =>
  evaluateLiurenRules(foundation(day, offset)).hits.map((h) => h.ruleId);
describe('Declarative registry and source derived Bifa conditions', () => {
  it('evaluates Bifa 94 only when a stated objective meets an actual transmission void', () => {
    const candidates = Array.from({ length: 12 }, (_, offset) => foundation(0, offset));
    const withVoid = required(
      candidates.find((f) => {
        const r = evaluateLiurenRules(f);
        return r.facts.firstVoid || r.facts.middleVoid || r.facts.lastVoid;
      }),
    );
    const noVoid = required(
      candidates.find((f) => {
        const r = evaluateLiurenRules(f);
        return !r.facts.firstVoid && !r.facts.middleVoid && !r.facts.lastVoid;
      }),
    );
    for (const objective of ['seek', 'avoid'] as const) {
      const yes = evaluateLiurenRules(withVoid, { objective });
      const no = evaluateLiurenRules(noVoid, { objective });
      expect(
        yes.hits.find((h) => h.ruleId === 'liuren.bifa.094')?.evidence['context.objective'],
      ).toBe(objective);
      expect(no.bifaAudit.find((h) => h.ruleId === 'liuren.bifa.094')?.status).toBe('not_matched');
    }
  });
  it('evaluates contextual Bifa rules with absent, positive and negative context', () => {
    const f = foundation(0, 0);
    const context = {
      transmissionSelectionDisputed: true,
      objective: 'avoid' as const,
      apparentHexagramControlsSubject: true,
      transmissionRelevant: false,
      categoryBranch: required(f.chart.lessons[0]).upper,
      unsolicitedCategoryObserved: true,
      repeatedQuestion: true,
      auspiciousSignsObserved: true,
      disasterAlreadyOccurred: true,
      ominousSignsObserved: true,
    };
    const numbers = [93, 94, 95, 97, 98, 99, 100];
    const id = (n: number) => `liuren.bifa.${String(n).padStart(3, '0')}`;
    const missing = evaluateLiurenRules(f);
    for (const n of numbers)
      expect(missing.bifaAudit.find((r) => r.ruleId === id(n))?.status).toBe('missing_context');
    const positive = evaluateLiurenRules(f, context);
    for (const n of [93, 95, 97, 98, 99, 100]) {
      const hit = positive.hits.find((r) => r.ruleId === id(n));
      expect(hit, id(n)).toBeDefined();
      expect(Object.keys(required(hit).evidence).some((k) => k.startsWith('context.'))).toBe(true);
    }
    const negative = evaluateLiurenRules(f, {
      ...context,
      transmissionSelectionDisputed: false,
      apparentHexagramControlsSubject: false,
      transmissionRelevant: true,
      unsolicitedCategoryObserved: false,
      repeatedQuestion: false,
      disasterAlreadyOccurred: false,
    });
    for (const n of [93, 95, 97, 98, 99, 100])
      expect(negative.bifaAudit.find((r) => r.ruleId === id(n))?.status).toBe('not_matched');
  });
  it('registers 100 unique Bifa entries and at least 30 derivative patterns with bilingual canon', () => {
    expect(BIFA_REGISTRY).toHaveLength(100);
    expect(new Set(BIFA_REGISTRY.map((r) => r.number)).size).toBe(100);
    expect(LIUREN_PATTERN_REGISTRY.length).toBeGreaterThanOrEqual(30);
    const zh = createCanonZhLoader(),
      en = createCanonEnLoader();
    for (const r of BIFA_REGISTRY) {
      expect(zh.lookup(r.clauseKey)?.classicalExcerpt).toBeTruthy();
      expect(en.lookup(r.clauseKey)?.termEn).toBeTruthy();
    }
    for (const r of LIUREN_PATTERN_REGISTRY) {
      expect(zh.lookup(`liuren:pattern.${r.code}`)).toBeDefined();
      expect(en.lookup(`liuren:pattern.${r.code}`)).toBeDefined();
    }
    expect(zh.keys().filter((k) => k.startsWith('liuren:general.'))).toHaveLength(144);
    expect(en.keys().filter((k) => k.startsWith('liuren:general.'))).toHaveLength(144);
  });
  it('checks original Daquan structural examples without implementation generated expectations', () => {
    expect(hits(16, 5)).toContain('liuren.bifa.001'); // Geng-Chen, Yin on You
    expect(hits(37, 2)).toContain('liuren.bifa.031'); // Xin-Chou: Mao-Si-Wei generate Xin
    expect(hits(52, 5)).toContain('liuren.bifa.032'); // Bing-Chen: Yin-Wei-Zi control Bing
    expect(hits(20, 1)).toContain('liuren.bifa.055'); // Jia-Shen: Mao on stem, You on branch
    expect(hits(22, 5)).toContain('liuren.bifa.053'); // Bing-Xu: Xu tomb on Si, Snake
    expect(hits(29, 3)).toContain('liuren.bifa.086'); // Gui-Si: Harmony on Shen on Si
    expect(hits(20, 2)).toContain('liuren.bifa.052'); // Chen blocks Yin
    expect(hits(20, 0)).not.toContain('liuren.bifa.052');
  });
  it('does not mark missing context or the negation of unknown as a fact', () => {
    const p = { op: 'eq', left: { field: 'missing' }, right: { value: 1 } } as const;
    expect(evaluatePredicate(p, {}).status).toBe('context_required');
    expect(evaluatePredicate({ op: 'not', item: p }, {}).status).toBe('context_required');
    expect(
      evaluatePredicate({ op: 'all', items: [p, { ...p, left: { value: 0 } }] }, {}).status,
    ).toBe('not_matched');
    expect(
      evaluatePredicate({ op: 'any', items: [p, { ...p, left: { value: 1 } }] }, {}).status,
    ).toBe('matched');
  });
  it('checks additional printed Bifa structures, including tombs, embryos and nobleman realms', () => {
    const sourceExamples = [
      [28, 3, true, 2, 11], // Ren-Chen: ghosts controlled by Yin on stem
      [43, 5, true, 2, 12], // Ding-Wei: Wei controls Zi on Ding
      [36, 4, false, 2, 15], // Geng: Zi drains to Dragon at night
      [38, 7, true, 8, 19], // Ren-Yin, seventh month: Wu embryo-wealth and vital qi
      [38, 7, true, 2, 20], // Ren-Yin, first month: Wu meets dead qi
      [20, 4, true, 2, 29], // Jia-Shen: water combination feeds stem, drains branch
      [10, 4, true, 2, 30], // Jia-Xu, Yin on Xu: fire combination drains stem, feeds branch
      [31, 4, true, 2, 33], // Yi-Wei: Hai birth transmits to Wei tomb
      [54, 9, true, 2, 34], // Wu-Wu: Shen birth controls initial Yin ghost
      [0, 4, true, 2, 46], // Jia-Zi: day noble on You, night noble on Mao
      [0, 8, true, 2, 64], // Jia-Zi: guest upper Shen controls Jia, stem upper Xu controls Zi
      [1, 3, true, 8, 65], // Yi-Chou: Wei tomb is autumn gate
      [0, 4, true, 2, 66], // Jia-Zi: Chen branch tomb is stem wealth
      [20, 7, true, 2, 78], // Jia-Shen: mutual prosperity
      [0, 3, true, 2, 82], // Jia-Zi: Hai intrinsic void, Yin on void earth
    ] as const;
    for (const [day, offset, daytime, month, number] of sourceExamples) {
      const rules = evaluateLiurenRules(foundation(day, offset, daytime, month));
      expect(
        rules.hits.map((h) => h.ruleId),
        `Bifa ${number}`,
      ).toContain(`liuren.bifa.${String(number).padStart(3, '0')}`);
    }
  });
  it('evaluates every pattern with all required structural fields across 720 plates', () => {
    for (let day = 0; day < 60; day++)
      for (let offset = 0; offset < 12; offset++) {
        const rules = evaluateLiurenRules(foundation(day, offset));
        expect(rules.patternAudit.every((p) => p.status !== 'context_required')).toBe(true);
        for (const h of rules.hits) expect(Object.keys(h.evidence).length).toBeGreaterThan(0);
      }
  });
  it('starts male life at Bing-Yin and female at Ren-Shen using explicit nominal ages', () => {
    const chart = foundation(0, 0).chart;
    expect(annualLife(chart, undefined)).toBeNull();
    expect(
      annualLife(chart, { gender: 'male', birthYearGanzhiIndex: 0, nominalAge: 1 })
        ?.annualGanzhiIndex,
    ).toBe(2);
    expect(
      annualLife(chart, { gender: 'female', birthYearGanzhiIndex: 0, nominalAge: 1 })
        ?.annualGanzhiIndex,
    ).toBe(8);
    expect(
      annualLife(chart, { gender: 'male', birthYearGanzhiIndex: 0, nominalAge: 2 })
        ?.annualGanzhiIndex,
    ).toBe(3);
    expect(
      annualLife(chart, { gender: 'female', birthYearGanzhiIndex: 0, nominalAge: 2 })
        ?.annualGanzhiIndex,
    ).toBe(7);
  });
});

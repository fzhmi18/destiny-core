import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildCanonCase, exportCasesJsonl } from '../src/index.js';
import { DEFAULT_ORTHODOX_PROFILE } from 'destiny-core/types';
import type { CanonCaseSeed } from '../src/index.js';
import seeds from '../data/seeds.json';
const frozen = new Map(
  readFileSync(new URL('../data/cases.jsonl', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((line) => {
      const row = JSON.parse(line);
      return [row.caseId, row] as const;
    }),
);
const seed: CanonCaseSeed = {
  caseId: 'test:printed',
  system: 'liuyao',
  sourceBook: 'Zeng Shan Bu Yi',
  sourceSection: '27',
  input: { kind: 'liuyao_plate', monthBranch: 11, dayGanzhi: 25, lines: [9, 7, 8, 7, 7, 6] },
  ruleProfile: DEFAULT_ORTHODOX_PROFILE,
  classicalOutcomeSummary: 'Printed plate only.',
  modernTags: [],
  provenance: {
    sourceUrl: 'https://zh.wikisource.org/w/index.php?oldid=2572918',
    edition: '2572918',
    locator: 'line 1043',
    eraOrAuthor: '清·野鹤老人（李文辉辑）',
    editionNote: '维基文库公版通行本原文排盘记录',
    licenseBasis: 'public_domain',
    transcriptionStatus: 'printed_plate_only',
    rights: 'public_domain_original',
    limitations: ['No full historical date.'],
  },
};
it('rebuilds deterministic features without inventing dates; exports sorted unique JSONL', () => {
  const a = buildCanonCase(seed);
  const b = buildCanonCase(seed);
  expect(a.record).toEqual(b.record);
  expect(
    a.graph.nodes.find((n) => n.kind === 'canonical_case_chart')?.payload.original,
  ).toMatchObject({ mask6: 27 });
  expect(a.record.featureSignature.discreteTokens).toContain('liuyao:hex:27');
  expect(exportCasesJsonl([a.record])).toBe(JSON.stringify(a.record) + '\n');
  expect(() => exportCasesJsonl([a.record, b.record])).toThrow(/duplicate/i);
});
it('rejects system/input mismatch, invalid integer facts, and invalid provenance schema', () => {
  expect(() => buildCanonCase({ ...seed, system: 'bazi' })).toThrow(/system/i);
  expect(() =>
    buildCanonCase({ ...seed, input: { ...seed.input, monthBranch: 12 } } as CanonCaseSeed),
  ).toThrow();
  expect(() =>
    buildCanonCase({
      ...seed,
      provenance: { ...seed.provenance, eraOrAuthor: '' },
    }),
  ).toThrow();
  expect(() =>
    buildCanonCase({
      ...seed,
      provenance: {
        ...seed.provenance,
        licenseBasis: 'unknown_license' as 'public_domain',
      },
    }),
  ).toThrow();
});
it.each(seeds)('replays frozen source facts for $caseId', (row) => {
  const { graph, record } = buildCanonCase(row as CanonCaseSeed);
  expect(record).toEqual(frozen.get(row.caseId));
  expect(graph.activeSystems).toContain(row.system);
  expect(record.featureSignature.signatureHash).toMatch(/^[0-9a-f]{64}$/);
  expect(record.graphHash).toMatch(/^[0-9a-f]{64}$/);
  if (row.input.kind === 'bazi_pillars')
    expect(
      graph.nodes.find((n) => n.kind === 'canonical_case_chart')?.payload.pillars,
    ).toHaveLength(4);
});

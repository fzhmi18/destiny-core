import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexLiurenClassicalCase, matchCasesByDiscreteTokens } from '@destiny-core/rag-cases';
import type { LiurenClassicalCase } from '@destiny-core/rag-cases';
import data from '../../rag-cases/data/liuren-classics.json';
import { buildLiurenChart, DEFAULT_LIUREN_PROFILE } from '../src/index.js';

describe('Liuren classical fact indexing', () => {
  it('indexes all printed plates without inventing historical times or outcomes', () => {
    const cases = data as readonly LiurenClassicalCase[];
    const rows = cases.map((seed) =>
      indexLiurenClassicalCase(
        seed,
        buildLiurenChart(seed.input.dayGanzhiIndex, seed.input.heavenOffset, {
          ...DEFAULT_LIUREN_PROFILE,
          shehaiPolicy: seed.shehaiPolicy,
        }),
      ),
    );
    expect(rows).toHaveLength(117);
    const first = rows[0];
    expect(first).toBeDefined();
    const matches = matchCasesByDiscreteTokens(first?.signature.discreteTokens ?? [], rows);
    expect(matches[0]?.jaccardScore).toBe(1);
    expect(rows.every((r) => r.provenance.transcriptionStatus === 'printed_plate_only')).toBe(true);
    expect(rows.map((row) => JSON.stringify(row)).join('\n') + '\n').toBe(
      readFileSync(new URL('../../rag-cases/data/liuren-cases.jsonl', import.meta.url), 'utf8'),
    );
  });
  it('rejects input drift, printed transmission drift and missing rights evidence', () => {
    const seed = data[0] as LiurenClassicalCase;
    const chart = buildLiurenChart(
      seed.input.dayGanzhiIndex,
      seed.input.heavenOffset,
      DEFAULT_LIUREN_PROFILE,
    );
    expect(() => indexLiurenClassicalCase({ ...seed, sourceBlobSha: '' }, chart)).toThrow(
      /provenance/,
    );
    expect(() => indexLiurenClassicalCase(seed, { ...chart, offset: 20 })).toThrow(
      /input mismatch/,
    );
    expect(() =>
      indexLiurenClassicalCase(seed, {
        ...chart,
        transmission: { ...chart.transmission, branches: [0, 0, 0] },
      }),
    ).toThrow(/do not reproduce/);
  });
});

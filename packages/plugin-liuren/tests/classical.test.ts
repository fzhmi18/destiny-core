import { describe, expect, it } from 'vitest';
import classics from '../../rag-cases/data/liuren-classics.json';
import { buildLiurenChart, DEFAULT_LIUREN_PROFILE } from '../src/index.js';

describe('Public-domain Zhinan printed classical plates, independent expectations', () => {
  it('contains at least eighty distinct attributed charts', () => {
    expect(classics.length).toBeGreaterThanOrEqual(80);
    expect(new Set(classics.map((c) => c.caseId)).size).toBe(classics.length);
    expect(classics.every((c) => c.sourceLine > 0 && c.sourceBlobSha.length === 40)).toBe(true);
  });
  for (const example of classics)
    it(`${example.caseId} ${example.sourceSection}`, () => {
      const c = buildLiurenChart(example.input.dayGanzhiIndex, example.input.heavenOffset, {
        ...DEFAULT_LIUREN_PROFILE,
        shehaiPolicy: example.shehaiPolicy as 'depth_then_mengzhongji' | 'mengzhongji_direct',
      });
      expect(c.lessons.map((l) => l.upper)).toEqual(example.expected.lessonUppers);
      expect(c.transmission.branches).toEqual(example.expected.transmissions);
    });
});

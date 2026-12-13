import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { z } from 'zod';
import type { RagCanonicalCase } from '@destiny-core/rag-cases';
const rowSchema = z
  .object({
    caseId: z.string(),
    system: z.string(),
    sourceBook: z.string(),
    featureSignature: z.object({ discreteTokens: z.array(z.string()) }).passthrough(),
    provenance: z.object({
      licenseBasis: z.literal('public_domain'),
      eraOrAuthor: z.string(),
      editionNote: z.string(),
    }),
  })
  .passthrough();
export function loadCases(): RagCanonicalCase[] {
  const paths = createRequire(import.meta.url).resolve.paths('@destiny-core/rag-cases') ?? [];
  const directory = paths.map((p) => join(p, '@destiny-core/rag-cases/data')).find(existsSync);
  if (!directory) throw new Error('Classical case corpus package not installed');
  return ['cases.jsonl', 'liuren-cases.jsonl'].flatMap((file) => {
    return readFileSync(join(directory, file), 'utf8')
      .split(/\r?\n/u)
      .filter(Boolean)
      .flatMap((line) => {
        const parsed = rowSchema.safeParse(JSON.parse(line));
        if (!parsed.success) return [];
        const r = parsed.data;
        return [
          {
            caseId: r.caseId,
            systemId: r.system,
            canonSourceId: r.sourceBook,
            sourceBook: r.sourceBook,
            eraOrAuthor: r.provenance.eraOrAuthor,
            editionNote: r.provenance.editionNote,
            licenseBasis: r.provenance.licenseBasis,
            signature: r.featureSignature,
            verdictClauseKeys: [],
          } as unknown as RagCanonicalCase,
        ];
      });
  });
}

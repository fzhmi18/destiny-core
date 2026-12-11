import type { RagFeatureSignature } from 'destiny-core/graph';
import type { ClauseKey, SystemId } from 'destiny-core/types';
export * from './record.js';
export * from './builder.js';
export * from './liuren.js';
export * from './qizheng.js';
export * from './taiyi.js';

import type { CaseLicenseBasis } from './record.js';

export interface RagCanonicalCase {
  readonly caseId: string;
  readonly systemId: SystemId;
  readonly canonSourceId: string;
  readonly sourceBook: string;
  readonly eraOrAuthor: string;
  readonly editionNote: string;
  readonly licenseBasis: CaseLicenseBasis;
  readonly signature: RagFeatureSignature;
  readonly verdictClauseKeys: readonly ClauseKey[];
}

export function matchCasesByDiscreteTokens(
  queryTokens: readonly string[],
  corpus: readonly RagCanonicalCase[],
): readonly { readonly item: RagCanonicalCase; readonly jaccardScore: number }[] {
  const querySet = new Set(queryTokens);
  return corpus
    .map((item) => {
      const caseSet = new Set(item.signature.discreteTokens);
      let intersection = 0;
      for (const tok of querySet) {
        if (caseSet.has(tok)) {
          intersection += 1;
        }
      }
      const union = querySet.size + caseSet.size - intersection;
      const jaccardScore = union === 0 ? 0 : intersection / union;
      return { item, jaccardScore };
    })
    .filter((entry) => entry.jaccardScore > 0)
    .sort((a, b) => b.jaccardScore - a.jaccardScore);
}

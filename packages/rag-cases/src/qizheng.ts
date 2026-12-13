import { DestinyValidationError } from 'destiny-core/types';
import { hashCanonical } from 'destiny-core/kernel';
import { ALL_THEME_DOMAINS } from 'destiny-core/types';
import type { RagFeatureSignature } from 'destiny-core/graph';
import type { RagCanonicalCase } from './index.js';
export interface PrintedQizhengCase {
  readonly caseId: string;
  readonly sourceWork: string;
  readonly sourceSection: string;
  readonly sourceUrl: string;
  readonly sourceExcerpt: string;
  readonly rights: 'public_domain_original_facts_only';
  readonly calibrationStatus: 'pending_collation' | 'source_verified';
  readonly facts: readonly {
    readonly subject: string;
    readonly field: 'mansion' | 'branch';
    readonly value: string;
  }[];
}
/** Indexes printed observations without inventing a Gregorian birth instant or modern coordinates. */
export function indexPrintedQizhengCase(seed: PrintedQizhengCase): RagCanonicalCase & {
  readonly provenance: PrintedQizhengCase;
  readonly printedFactsHash: string;
} {
  if (
    seed.rights !== 'public_domain_original_facts_only' ||
    !seed.sourceExcerpt ||
    !seed.sourceUrl ||
    !seed.facts.length
  )
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      'Printed Qizheng case requires source provenance and recorded facts.',
    );
  const discreteTokens = seed.facts
    .map((f) => `qizheng:printed:${f.subject}:${f.field}:${f.value}`)
    .sort();
  const base = {
    schemaVersion: '1.0' as const,
    activeSystems: ['qizheng'] as const,
    discreteTokens,
    themeVector: Object.fromEntries(
      ALL_THEME_DOMAINS.map((t) => [t, 0]),
    ) as RagFeatureSignature['themeVector'],
  };
  return {
    caseId: seed.caseId,
    systemId: 'qizheng',
    canonSourceId: 'guolao_xingzong',
    sourceBook: seed.sourceWork,
    eraOrAuthor: '明·陆位辑 / 郑希诚',
    editionNote: `${seed.sourceSection}; ${seed.calibrationStatus}`,
    licenseBasis: 'public_domain',
    signature: { ...base, signatureHash: hashCanonical(base) },
    verdictClauseKeys: [],
    provenance: seed,
    printedFactsHash: hashCanonical({ excerpt: seed.sourceExcerpt, facts: seed.facts }),
  };
}

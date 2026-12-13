import { DestinyValidationError } from 'destiny-core/types';
import { hashCanonical } from 'destiny-core/kernel';
import { ALL_THEME_DOMAINS } from 'destiny-core/types';
import type { RagFeatureSignature } from 'destiny-core/graph';
import type { RagCanonicalCase } from './index.js';

export interface LiurenClassicalCase {
  readonly caseId: string;
  readonly sourceBook: string;
  readonly sourceSection: string;
  readonly sourceUrl: string;
  readonly sourceLine: number;
  readonly sourceBlobSha: string;
  readonly rights: 'public_domain_original_facts_only';
  readonly transcriptionStatus: 'printed_plate_only';
  readonly input: { readonly dayGanzhiIndex: number; readonly heavenOffset: number };
  readonly expected: {
    readonly transmissions: readonly number[];
    readonly lessonUppers: readonly number[];
  };
  readonly shehaiPolicy: 'depth_then_mengzhongji' | 'mengzhongji_direct';
  readonly schoolNote?: string;
  readonly limitations: readonly string[];
}
/** Structural boundary keeps the case package independent of optional plugins. */
export interface PrintedLiurenEvaluation {
  readonly dayGanzhiIndex: number;
  readonly offset: number;
  readonly profile: Readonly<Record<string, unknown>>;
  readonly lessons: readonly { readonly upper: number }[];
  readonly transmission: {
    readonly method: string;
    readonly subtype: string;
    readonly branches: readonly number[];
  };
}
export function indexLiurenClassicalCase(
  seed: LiurenClassicalCase,
  chart: PrintedLiurenEvaluation,
): RagCanonicalCase & {
  readonly provenance: LiurenClassicalCase;
  readonly chartHash: string;
} {
  if (seed.rights !== 'public_domain_original_facts_only' || seed.sourceBlobSha.length !== 40) {
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      'Classical source provenance is required.',
    );
  }
  if (
    seed.input.dayGanzhiIndex !== chart.dayGanzhiIndex ||
    seed.input.heavenOffset !== chart.offset
  ) {
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Printed chart input mismatch.');
  }
  const printed = {
    transmissions: chart.transmission.branches,
    lessonUppers: chart.lessons.map((l) => l.upper),
  };
  if (hashCanonical(printed) !== hashCanonical(seed.expected))
    throw new DestinyValidationError(
      'ERR_INVALID_ARGUMENT',
      'Printed chart facts do not reproduce.',
    );
  const discreteTokens = [
    `liuren:method:${chart.transmission.method}`,
    `liuren:subtype:${chart.transmission.subtype}`,
    ...chart.transmission.branches.map((b, i) => `liuren:transmission:${i}:${b}`),
  ].sort();
  const base = {
    schemaVersion: '1.0' as const,
    activeSystems: ['liuren' as const],
    discreteTokens,
    themeVector: Object.fromEntries(
      ALL_THEME_DOMAINS.map((theme) => [theme, 0]),
    ) as RagFeatureSignature['themeVector'],
  };
  return {
    caseId: seed.caseId,
    systemId: 'liuren',
    canonSourceId: 'liuren_zhinan',
    sourceBook: seed.sourceBook,
    eraOrAuthor: '明·陈公献',
    editionNote: `${seed.sourceSection}; SHA ${seed.sourceBlobSha.slice(0, 12)}`,
    licenseBasis: 'public_domain',
    signature: { ...base, signatureHash: hashCanonical(base) },
    verdictClauseKeys: [`liuren:method.${chart.transmission.method}`],
    provenance: seed,
    chartHash: hashCanonical(chart),
  };
}

import { hashCanonical } from 'destiny-core/kernel';
import { ALL_THEME_DOMAINS } from 'destiny-core/types';
import type { RagFeatureSignature } from 'destiny-core/graph';
import type { RagCanonicalCase } from './index.js';

export interface PrintedTaiyiCase {
  readonly caseId: string;
  readonly canonSourceId: 'taiyi_jinjing_shijing' | 'taiyi_tongzong_baojian';
  readonly sourceSection: string;
  readonly sourceUrl: string;
  readonly rights: 'public_domain_original_numeric_facts_only';
  readonly collationStatus:
    'transcription_reference_not_facsimile_collated' | 'disputed_fields_facsimile_collated';
  readonly bureau?: number;
  readonly dun?: 'yang' | 'yin';
  readonly facts: Readonly<Record<string, number>>;
  readonly disagreement?: Readonly<Record<string, unknown>>;
}
/** Preserve printed facts and disagreements; never manufacture a historical UTC instant. */
export function indexPrintedTaiyiCase(seed: PrintedTaiyiCase): RagCanonicalCase & {
  readonly provenance: PrintedTaiyiCase;
  readonly printedFactsHash: string;
} {
  if (
    ![seed.sourceUrl, seed.sourceSection, seed.caseId].every(Boolean) ||
    !Object.keys(seed.facts).length
  )
    throw new RangeError('Printed Taiyi facts require complete provenance.');
  if (
    seed.rights !== 'public_domain_original_numeric_facts_only' ||
    Object.values(seed.facts).some((n) => !Number.isSafeInteger(n))
  )
    throw new RangeError('Printed Taiyi cases require original public-domain integer facts.');
  if (
    seed.bureau !== undefined &&
    (!Number.isInteger(seed.bureau) || seed.bureau < 1 || seed.bureau > 72)
  )
    throw new RangeError('Taiyi bureau must be 1 through 72.');
  const discreteTokens = [
    ...Object.entries(seed.facts).map(([field, value]) => `taiyi:printed:${field}:${value}`),
    ...(seed.bureau === undefined ? [] : [`taiyi:bureau:${seed.bureau}`]),
    ...(seed.dun === undefined ? [] : [`taiyi:dun:${seed.dun}`]),
  ].sort();
  const base = {
    schemaVersion: '1.0' as const,
    activeSystems: ['taiyi'] as const,
    discreteTokens,
    themeVector: Object.fromEntries(
      ALL_THEME_DOMAINS.map((t) => [t, 0]),
    ) as RagFeatureSignature['themeVector'],
  };
  return {
    caseId: seed.caseId,
    systemId: 'taiyi',
    canonSourceId: seed.canonSourceId,
    publicDomainVerified: true,
    signature: { ...base, signatureHash: hashCanonical(base) },
    verdictClauseKeys: [],
    provenance: seed,
    printedFactsHash: hashCanonical(seed),
  };
}

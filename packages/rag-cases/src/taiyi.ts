import { DestinyValidationError } from 'destiny-core/types';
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
const TAIYI_BOOK_META = {
  taiyi_jinjing_shijing: { sourceBook: '太乙金镜式经', eraOrAuthor: '唐·王希明' },
  taiyi_tongzong_baojian: { sourceBook: '太乙统宗宝鉴', eraOrAuthor: '元·晓山老人' },
} as const;

/** Preserve printed facts and disagreements; never manufacture a historical UTC instant. */
export function indexPrintedTaiyiCase(seed: PrintedTaiyiCase): RagCanonicalCase & {
  readonly provenance: PrintedTaiyiCase;
  readonly printedFactsHash: string;
} {
  if (
    ![seed.sourceUrl, seed.sourceSection, seed.caseId].every(Boolean) ||
    !Object.keys(seed.facts).length
  )
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      'Printed Taiyi facts require complete provenance.',
    );
  if (
    seed.rights !== 'public_domain_original_numeric_facts_only' ||
    Object.values(seed.facts).some((n) => !Number.isSafeInteger(n))
  )
    throw new DestinyValidationError(
      'ERR_OUT_OF_RANGE',
      'Printed Taiyi cases require original public-domain integer facts.',
    );
  if (
    seed.bureau !== undefined &&
    (!Number.isInteger(seed.bureau) || seed.bureau < 1 || seed.bureau > 72)
  )
    throw new DestinyValidationError('ERR_INVALID_ARGUMENT', 'Taiyi bureau must be 1 through 72.');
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
  const meta = TAIYI_BOOK_META[seed.canonSourceId];
  return {
    caseId: seed.caseId,
    systemId: 'taiyi',
    canonSourceId: seed.canonSourceId,
    sourceBook: meta.sourceBook,
    eraOrAuthor: meta.eraOrAuthor,
    editionNote: `${seed.sourceSection}; ${seed.collationStatus}`,
    licenseBasis: 'public_domain',
    signature: { ...base, signatureHash: hashCanonical(base) },
    verdictClauseKeys: [],
    provenance: seed,
    printedFactsHash: hashCanonical(seed),
  };
}

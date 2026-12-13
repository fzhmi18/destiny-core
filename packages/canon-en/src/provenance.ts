import { DestinyValidationError } from 'destiny-core/types';
export type CanonLicenseBasis = 'public_domain' | 'original_synthesis';

export interface CanonProvenance {
  readonly sourceBook: string;
  readonly eraOrAuthor: string;
  readonly editionNote: string;
  readonly licenseBasis: CanonLicenseBasis;
}

export function validateCanonProvenance(provenance: Partial<CanonProvenance>): CanonProvenance {
  if (typeof provenance.sourceBook !== 'string' || provenance.sourceBook.trim().length === 0) {
    throw new DestinyValidationError(
      'ERR_INVALID_PROVENANCE',
      'Canon provenance requires non-empty sourceBook.',
    );
  }
  if (typeof provenance.eraOrAuthor !== 'string' || provenance.eraOrAuthor.trim().length === 0) {
    throw new DestinyValidationError(
      'ERR_INVALID_PROVENANCE',
      'Canon provenance requires non-empty eraOrAuthor.',
    );
  }
  if (typeof provenance.editionNote !== 'string' || provenance.editionNote.trim().length === 0) {
    throw new DestinyValidationError(
      'ERR_INVALID_PROVENANCE',
      'Canon provenance requires non-empty editionNote.',
    );
  }
  if (
    provenance.licenseBasis !== 'public_domain' &&
    provenance.licenseBasis !== 'original_synthesis'
  ) {
    throw new DestinyValidationError(
      'ERR_INVALID_PROVENANCE',
      'Canon provenance licenseBasis must be "public_domain" or "original_synthesis".',
    );
  }
  return {
    sourceBook: provenance.sourceBook,
    eraOrAuthor: provenance.eraOrAuthor,
    editionNote: provenance.editionNote,
    licenseBasis: provenance.licenseBasis,
  };
}

export function attachProvenance<T extends object>(
  entries: Readonly<Record<string, T>>,
  defaults: CanonProvenance,
): Readonly<Record<string, T & CanonProvenance>> {
  const validDefaults = validateCanonProvenance(defaults);
  const out: Record<string, T & CanonProvenance> = {};
  for (const [key, entry] of Object.entries(entries)) {
    const raw = entry as T & Partial<CanonProvenance>;
    const prov = validateCanonProvenance({
      sourceBook: raw.sourceBook ?? validDefaults.sourceBook,
      eraOrAuthor: raw.eraOrAuthor ?? validDefaults.eraOrAuthor,
      editionNote: raw.editionNote ?? validDefaults.editionNote,
      licenseBasis: raw.licenseBasis ?? validDefaults.licenseBasis,
    });
    out[key] = { ...raw, ...prov };
  }
  return out;
}

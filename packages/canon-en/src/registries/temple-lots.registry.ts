import type { CanonEntryEn } from '../index.js';
const entries: Record<string, CanonEntryEn> = {};
for (let lot = 1; lot <= 92; lot++) {
  const key = `temple_lots:ssgw.lot_${String(lot).padStart(2, '0')}` as const;
  entries[key] = {
    clauseKey: key,
    sourceWorkEn: 'destiny-core v1.3 structural reading framework',
    termEn: `Sanshan Guowang lot ${lot}`,
    summaryEn:
      'The engine locates the lot. An external edition adapter must supply the title, poem and traditional interpretations. Record the question, verify provenance and compare actions using real evidence.',
    sourceBook: 'destiny-core v1.3 structural reading framework',
    eraOrAuthor: 'destiny-core project authors',
    editionNote: 'Original guidance v1; no classical quotation or legacy corpus copied.',
    licenseBasis: 'original_synthesis',
    interpretationStatus: 'structural_only',
    editionTextStatus: 'external_edition_adapter_required',
    observabilityLimitations: ['SYMBOLIC_RULES_NOT_EMPIRICAL', 'EXTERNAL_EDITION_ADAPTER_REQUIRED'],
    readingFramework: {
      context: 'Record question and circumstances.',
      edition: 'Verify the injected edition and its rights.',
      reflection: 'Use symbols as reflection prompts.',
      evidence:
        'Compare actions using observed evidence; infer no health, lifespan or inevitable events.',
    },
  };
}
export const TEMPLE_LOTS_EN = entries;

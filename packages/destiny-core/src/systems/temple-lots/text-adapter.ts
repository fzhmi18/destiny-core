import { DestinyValidationError } from '../../types/errors.js';
import type { TempleLotTextAdapter } from './index.js';

/** Text loading is explicit and asynchronous, independent of casting and replay. */
export async function loadTempleLotEditionText(
  locator: { readonly templeId: string; readonly lotNumber: number },
  adapter: TempleLotTextAdapter,
) {
  const edition = { ...adapter.edition };
  const values = Object.values(edition);
  if (values.length !== 5 || values.some((value) => typeof value !== 'string' || !value.trim())) {
    throw new DestinyValidationError(
      'ERR_INVALID_PROVENANCE',
      'Complete edition provenance is required.',
    );
  }
  if (!/^https?:\/\//u.test(edition.sourceUrl)) {
    throw new DestinyValidationError(
      'ERR_INVALID_PROVENANCE',
      'An HTTP source locator is required.',
    );
  }
  const text = await adapter.lookup(locator.templeId, locator.lotNumber);
  if (!text) {
    throw new DestinyValidationError(
      'ERR_MISSING_EVIDENCE',
      'The external edition has no text at this locator.',
    );
  }
  return {
    editionTextStatus: 'external_edition_text_loaded' as const,
    edition,
    text: { ...text, interpretations: { ...text.interpretations } },
    locator: { ...locator },
  };
}

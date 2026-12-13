import { createCanonZhLoader, type CanonEntryZh } from './index.js';
import type { ClauseKey } from 'destiny-core/types';

/** Structural lookup remains synchronous; the verse corpus is a separate lazy chunk. */
export async function loadExtendedCanonZhEntry(key: ClauseKey): Promise<CanonEntryZh | undefined> {
  const entry = createCanonZhLoader().lookup(key);
  if (!entry || !/^bone_weight:verse\.\d+$/u.test(key)) return entry;
  const { BONE_VERSES } = await import('./registries/bone-verses.registry.js');
  const verse = BONE_VERSES[Number(key.split('.')[1])];
  if (!verse) return entry;
  return {
    ...entry,
    classicalExcerpt: verse,
    licenseBasis: 'public_domain',
    interpretationStatus: 'pending_collation',
  };
}

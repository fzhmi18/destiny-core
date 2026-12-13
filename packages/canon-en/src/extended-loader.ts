import { createCanonEnLoader, type CanonEntryEn } from './index.js';
import type { ClauseKey } from 'destiny-core/types';

export async function loadExtendedCanonEnEntry(key: ClauseKey): Promise<CanonEntryEn | undefined> {
  const entry = createCanonEnLoader().lookup(key);
  if (!entry || !/^bone_weight:verse\.\d+$/u.test(key)) return entry;
  const { BONE_READINGS_EN } = await import('./registries/bone-readings.registry.js');
  const reading = BONE_READINGS_EN[Number(key.split('.')[1])];
  return reading ? { ...entry, summaryEn: `${entry.summaryEn} ${reading}` } : entry;
}

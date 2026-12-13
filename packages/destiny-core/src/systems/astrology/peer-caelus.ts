import { requireOptionalPeer } from '../../primitives/optional-peer.js';

import type * as CaelusApi from 'caelus';
type CaelusModule = typeof CaelusApi;
import type * as CaelusEmbeddedApi from 'caelus/data-embedded';
type CaelusEmbeddedModule = typeof CaelusEmbeddedApi;

let caelusMod: CaelusModule | null = null;
let caelusEmbeddedMod: CaelusEmbeddedModule | null = null;
let caelusLoadError: unknown = null;

try {
  caelusMod = await import('caelus');
  caelusEmbeddedMod = await import('caelus/data-embedded');
} catch (err) {
  caelusMod = null;
  caelusEmbeddedMod = null;
  caelusLoadError = err;
}

let cachedEngine: InstanceType<CaelusModule['Engine']> | null = null;

export function getCaelus(): CaelusModule {
  return requireOptionalPeer(
    caelusMod,
    'caelus',
    'destiny-core/systems/astrology',
    caelusLoadError,
  );
}

export function getCaelusEmbeddedData(): CaelusEmbeddedModule['embeddedData'] {
  return requireOptionalPeer(
    caelusEmbeddedMod,
    'caelus',
    'destiny-core/systems/astrology',
    caelusLoadError,
  ).embeddedData;
}

export function getCaelusEngine(): InstanceType<CaelusModule['Engine']> {
  if (cachedEngine) return cachedEngine;
  const mod = getCaelus();
  cachedEngine = new mod.Engine(getCaelusEmbeddedData());
  return cachedEngine;
}

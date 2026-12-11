import { readFileSync, writeFileSync } from 'node:fs';
import { engineFingerprint, compiledEngineDigest } from './engine-fingerprint.mjs';
const expected = { ...engineFingerprint(), compiledJsSha256: compiledEngineDigest() };
const stamped = JSON.parse(
  readFileSync(new URL('../packages/destiny-core/dist/build-provenance.json', import.meta.url)),
);
if (Object.entries(expected).some(([key, value]) => stamped[key] !== value))
  throw new Error('Rebuild core before explicitly refreshing the case-engine pin.');
// Explicit maintainer action, never invoked automatically by a build or gate.
writeFileSync(
  new URL('../packages/rag-cases/data/engine-lock.json', import.meta.url),
  JSON.stringify(expected, null, 2) + '\n',
);

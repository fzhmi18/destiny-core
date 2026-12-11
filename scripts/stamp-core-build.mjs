import { writeFileSync } from 'node:fs';
import { engineFingerprint, compiledEngineDigest } from './engine-fingerprint.mjs';
writeFileSync(
  new URL('../packages/destiny-core/dist/build-provenance.json', import.meta.url),
  JSON.stringify({ ...engineFingerprint(), compiledJsSha256: compiledEngineDigest() }, null, 2) +
    '\n',
);

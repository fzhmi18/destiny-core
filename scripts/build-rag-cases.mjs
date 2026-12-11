import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { digest, engineFingerprint, compiledEngineDigest } from './engine-fingerprint.mjs';
import { buildCanonCase, exportCasesJsonl } from '../packages/rag-cases/dist/index.js';

const root = resolve(import.meta.dirname, '..');
const data = resolve(root, 'packages/rag-cases/data');
const pin = JSON.parse(readFileSync(resolve(data, 'engine-lock.json'), 'utf8'));
const expected = { ...engineFingerprint(), compiledJsSha256: compiledEngineDigest() };
const stamped = JSON.parse(
  readFileSync(resolve(root, 'packages/destiny-core/dist/build-provenance.json')),
);
if (Object.entries(expected).some(([key, value]) => pin[key] !== value || stamped[key] !== value))
  throw new Error('Pinned engine mismatch. Review and refresh engine-lock.json explicitly.');
const inputPath = resolve(process.argv[2] ?? resolve(data, 'seeds.json'));
const seeds = JSON.parse(readFileSync(inputPath, 'utf8'));
const rows = seeds.map((s) => buildCanonCase(s).record);
const jsonl = exportCasesJsonl(rows);
const destination = resolve(process.argv[3] ?? data);
mkdirSync(destination, { recursive: true });
writeFileSync(resolve(destination, 'cases.jsonl'), jsonl);
writeFileSync(
  resolve(destination, 'manifest.json'),
  JSON.stringify(
    {
      schemaVersion: '1.0',
      engine: pin,
      inputSha256: digest(readFileSync(inputPath)),
      jsonlSha256: digest(jsonl),
      count: rows.length,
      bySystem: Object.fromEntries(
        ['bazi', 'liuyao', 'astrology', 'fengshui'].map((s) => [
          s,
          rows.filter((r) => r.system === s).length,
        ]),
      ),
      scope: 'Original printed facts, not independently verified historical outcomes.',
    },
    null,
    2,
  ) + '\n',
);
console.log(`Built ${rows.length} deterministic classical case rows: ${destination}`);

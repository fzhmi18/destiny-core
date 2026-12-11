import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { buildLiurenChart, DEFAULT_LIUREN_PROFILE } from '../packages/plugin-liuren/dist/index.js';
import { indexLiurenClassicalCase } from '../packages/rag-cases/dist/index.js';

const root = resolve(import.meta.dirname, '..');
const data = resolve(root, 'packages/rag-cases/data');
const seeds = JSON.parse(readFileSync(resolve(data, 'liuren-classics.json'), 'utf8'));
const digest = (value) => createHash('sha256').update(value).digest('hex');
const rows = seeds.map((seed) =>
  indexLiurenClassicalCase(
    seed,
    buildLiurenChart(seed.input.dayGanzhiIndex, seed.input.heavenOffset, {
      ...DEFAULT_LIUREN_PROFILE,
      shehaiPolicy: seed.shehaiPolicy,
    }),
  ),
);
const jsonl = rows.map((row) => JSON.stringify(row)).join('\n') + '\n';
writeFileSync(resolve(data, 'liuren-cases.jsonl'), jsonl);
writeFileSync(
  resolve(data, 'liuren-manifest.json'),
  JSON.stringify(
    {
      schemaVersion: '1.0',
      count: rows.length,
      sourceCommit: '4a6d6f2088825f132521d848c2ea86cf9c9a7620',
      sourceBlob: 'd9d5fdac107e6cda8e2746718d2e88531667d91b',
      inputSha256: digest(readFileSync(resolve(data, 'liuren-classics.json'))),
      jsonlSha256: digest(jsonl),
      pluginBundleSha256: digest(
        readFileSync(resolve(root, 'packages/plugin-liuren/dist/index.js')),
      ),
      scope:
        'Historical printed four lessons and transmissions; no inferred historical instant or independently verified outcome.',
    },
    null,
    2,
  ) + '\n',
);
console.log(`Indexed ${rows.length} independently transcribed Liuren classical plates.`);

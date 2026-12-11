import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { digest } from './engine-fingerprint.mjs';
const root = resolve(import.meta.dirname, '..');
const source = resolve(root, 'packages/rag-cases/data');
const passes = [];
for (const suffix of ['a', 'b']) {
  const directory = resolve(root, 'tasks/audit', `case-rebuild-${suffix}`);
  const result = spawnSync(
    process.execPath,
    ['scripts/build-rag-cases.mjs', resolve(source, 'seeds.json'), directory],
    { cwd: root, encoding: 'utf8' },
  );
  if (result.status !== 0) throw new Error(result.stderr || result.stdout);
  passes.push({
    jsonl: digest(readFileSync(resolve(directory, 'cases.jsonl'))),
    manifest: digest(readFileSync(resolve(directory, 'manifest.json'))),
  });
}
const frozen = {
  jsonl: digest(readFileSync(resolve(source, 'cases.jsonl'))),
  manifest: digest(readFileSync(resolve(source, 'manifest.json'))),
};
const passed = passes.every((p) => p.jsonl === frozen.jsonl && p.manifest === frozen.manifest);
writeFileSync(
  resolve(root, 'tasks/audit/cases.json'),
  JSON.stringify({ passed, frozen, rebuilds: passes }, null, 2) + '\n',
);
console.log(`Case rebuilds: ${passed ? 'byte-identical' : 'MISMATCH'}`);
if (!passed) process.exitCode = 1;

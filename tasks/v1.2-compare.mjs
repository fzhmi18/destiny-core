import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const before = execFileSync('git', ['show', 'v1.1.0:packages/rag-cases/data/cases.jsonl'], {
  encoding: 'utf8',
})
  .trim()
  .split('\n')
  .map(JSON.parse);
const after = readFileSync('packages/rag-cases/data/cases.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map(JSON.parse);
assert.equal(before.length, 194);
assert.equal(after.length, 194);
assert.deepEqual(
  after.map((r) => r.graphHash),
  before.map((r) => r.graphHash),
);
writeFileSync(
  'tasks/v1.2/hash-preservation.json',
  JSON.stringify({ baseline: 'v1.1.0', cases: 194, unchanged: 194, drift: 0 }, null, 2) + '\n',
);

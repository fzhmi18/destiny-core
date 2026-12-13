import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { digest } from './engine-fingerprint.mjs';

const root = resolve(import.meta.dirname, '..');
const audit = resolve(root, 'tasks/audit');
const zones = ['UTC', 'America/New_York', 'Pacific/Honolulu', 'Asia/Shanghai'];
mkdirSync(audit, { recursive: true });
const results = [];
let reference;
for (const timezone of zones) {
  const run = spawnSync(process.execPath, ['scripts/export-cross-end-baseline.mjs'], {
    cwd: root,
    env: { ...process.env, TZ: timezone },
    encoding: 'utf8',
    maxBuffer: 10_000_000,
  });
  if (run.status !== 0) throw new Error(`Baseline failed in ${timezone}: ${run.stderr}`);
  // Exporter contains no wall-clock timestamps or runtime-dependent metadata.
  // Compare the entire DTO and graph hashes without masking any fields.
  const snapshot = readFileSync(resolve(audit, 'cross-end-baseline.json'), 'utf8');
  reference ??= snapshot;
  results.push({
    timezone,
    exitCode: run.status,
    snapshotSha256: digest(snapshot),
    equal: snapshot === reference,
  });
}
const passed = results.every((r) => r.equal);
writeFileSync(
  resolve(audit, 'timezones.json'),
  JSON.stringify({ passed, results }, null, 2) + '\n',
);
if (!passed)
  throw new Error('Host timezone changed baseline values; see tasks/audit/timezones.json');
writeFileSync(resolve(audit, 'node-baselines.json'), reference);
writeFileSync(resolve(root, 'tasks/node-baselines.json'), reference);
console.log(
  `Timezones: ${results.length}/${zones.length} identical; SHA256=${results[0].snapshotSha256}`,
);
console.log('Updated tasks/node-baselines.json and tasks/audit/node-baselines.json');

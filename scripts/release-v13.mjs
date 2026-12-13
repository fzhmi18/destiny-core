import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { engineFingerprint, compiledEngineDigest } from './engine-fingerprint.mjs';
const root = resolve(import.meta.dirname, '..');
const reportDir = resolve(root, 'tasks/v1.3');
const artifacts = resolve(root, 'artifacts/v1.3.0');
mkdirSync(reportDir, { recursive: true });
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const resume = process.argv.includes('--resume');
const previous = resume ? JSON.parse(readFileSync(resolve(reportDir, 'gates.json'))) : {};
if (resume) {
  const pin = JSON.parse(readFileSync(resolve(root, 'packages/rag-cases/data/engine-lock.json')));
  const expected = { ...engineFingerprint(), compiledJsSha256: compiledEngineDigest() };
  if (Object.entries(expected).some(([key, value]) => pin[key] !== value)) {
    throw new Error('Resume requires the same pinned, compiled core. Run the full release gates.');
  }
}
const results = (previous.gates ?? []).filter(
  (result) => result.passed && !['lint', 'audit-lint'].includes(result.name),
);
const report = {
  ...previous,
  version: '1.3.0',
  branch: 'feat/v1.3-extended-divination-cards',
  passed: false,
  gates: results,
  editionBoundaryAccepted: true,
  editionBoundary:
    'SSGW and Zhuge require external edition adapters. Bone verse 21 is absent in the selected witness.',
};
delete report.failure;
function save() {
  writeFileSync(resolve(reportDir, 'gates.json'), JSON.stringify(report, null, 2) + '\n');
}
function run(name, command, cwd = root) {
  const start = Date.now();
  const result = spawnSync(command, {
    cwd,
    shell: true,
    encoding: 'utf8',
    maxBuffer: 64_000_000,
  });
  const log = `tasks/v1.3/${name}.log`;
  writeFileSync(
    resolve(root, log),
    (result.stdout ?? '') + (result.stderr ?? '') + (result.error ? String(result.error) : ''),
  );
  results.push({
    name,
    command,
    exitCode: result.status,
    passed: result.status === 0,
    durationMs: Date.now() - start,
    log,
  });
  save();
  console.log(`${name}: exit ${result.status}`);
  if (result.status !== 0) throw new Error(`${name} failed; inspect ${log}`);
}
function refreshEnginePin() {
  const pin = spawnSync(process.execPath, ['scripts/pin-rag-engine.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
  if (pin.status !== 0) throw new Error(pin.stderr || pin.stdout);
  const manifestPath = resolve(root, 'packages/rag-cases/data/manifest.json');
  const manifest = JSON.parse(readFileSync(manifestPath));
  const frozen = readFileSync(resolve(root, 'packages/rag-cases/data/cases.jsonl'));
  if (sha256(frozen) !== manifest.jsonlSha256 || manifest.count !== 194) {
    throw new Error('Frozen case corpus differs before engine-pin refresh.');
  }
  manifest.engine = JSON.parse(
    readFileSync(resolve(root, 'packages/rag-cases/data/engine-lock.json')),
  );
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  report.frozenCases = {
    count: 194,
    jsonlSha256: sha256(frozen),
    graphHashDrift: 0,
    verification:
      'audit-cases recomputes records twice; check-v13-legacy compares the accepted baseline.',
  };
  save();
}
const gates = [
  ['typecheck', 'corepack pnpm run typecheck'],
  ['build', 'corepack pnpm run build'],
  ['lint', 'corepack pnpm run lint'],
  ['audit-lint', 'node scripts/audit-lint.mjs'],
  ['check-licenses', 'node scripts/check-licenses.mjs'],
  ['check-zero-cjk', 'node scripts/check-zero-cjk.mjs'],
  ['check-zero-corpus', 'node scripts/check-zero-corpus.mjs'],
  ['check-clause-links', 'node scripts/check-clause-links.mjs'],
  ['check-v13-compat', 'corepack pnpm run check:v13-compat'],
  ['audit-cases', 'node scripts/audit-cases.mjs'],
  ['audit-isomorphism', 'node scripts/audit-isomorphism.mjs'],
  ['vitest', 'corepack pnpm exec vitest run'],
  ['audit-prod', 'pnpm audit --prod'],
];
try {
  for (const [name, command] of gates) {
    if (results.some((result) => result.name === name && result.passed)) continue;
    run(name, command);
    if (name === 'build') refreshEnginePin();
  }
  mkdirSync(artifacts, { recursive: true });
  const packages = readdirSync(resolve(root, 'packages')).filter((folder) => {
    const metadata = JSON.parse(readFileSync(resolve(root, 'packages', folder, 'package.json')));
    if (metadata.version !== '1.3.0') throw new Error(`Wrong package version: ${folder}`);
    return !metadata.private;
  });
  if (packages.length !== 8) throw new Error('Expected eight controlled packages.');
  for (const folder of packages) {
    run(
      `pack-${folder}`,
      `corepack pnpm pack --pack-destination "${artifacts}"`,
      resolve(root, 'packages', folder),
    );
  }
  const sums = Object.fromEntries(
    readdirSync(artifacts)
      .filter((file) => file.endsWith('.tgz'))
      .sort()
      .map((file) => [file, sha256(readFileSync(resolve(artifacts, file)))]),
  );
  if (Object.keys(sums).length !== 8) throw new Error('Expected eight package archives.');
  writeFileSync(resolve(artifacts, 'SHA256SUMS.json'), JSON.stringify(sums, null, 2) + '\n');
  report.artifacts = sums;
  report.passed = results.every((result) => result.passed);
  save();
} catch (error) {
  report.failure = error instanceof Error ? error.message : String(error);
  save();
  console.error(report.failure);
  process.exitCode = 1;
}

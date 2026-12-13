import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { FREEZE_MUTATIONS } from './freeze-mutations.registry.mjs';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'tasks/freeze-mutations');
mkdirSync(output, { recursive: true });
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

function runTests(id, tests) {
  const reportPath = resolve(output, `${id}.json`);
  rmSync(reportPath, { force: true });
  const run = spawnSync(
    process.execPath,
    [
      resolve(root, 'node_modules/vitest/vitest.mjs'),
      'run',
      '--maxWorkers=2',
      ...tests,
      '--reporter=json',
      `--outputFile=${reportPath}`,
    ],
    {
      cwd: root,
      encoding: 'utf8',
      timeout: 180000,
      maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' },
    },
  );
  writeFileSync(resolve(output, `${id}.log`), (run.stdout ?? '') + (run.stderr ?? ''));
  const report = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, 'utf8')) : {};
  const failed = (report.testResults ?? [])
    .flatMap((suite) => suite.assertionResults ?? [])
    .filter((test) => test.status === 'failed');
  const assertionFailures = failed.filter((test) =>
    (test.failureMessages ?? []).some((message) => /AssertionError/u.test(message)),
  );
  return {
    exitCode: run.status,
    totalTests: report.numTotalTests ?? 0,
    failedTests: report.numFailedTests ?? 0,
    assertionFailures: assertionFailures.length,
    failedTestNames: assertionFailures.map((test) => test.fullName),
    infrastructureFailure:
      run.status === null ||
      !report.numTotalTests ||
      (report.numRuntimeErrorTestSuites ?? 0) > 0 ||
      (report.testResults ?? []).some(
        (suite) =>
          suite.status === 'failed' &&
          !(suite.assertionResults ?? []).some((test) => test.status === 'failed'),
      ),
  };
}

function replaceTarget(source, mutation) {
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  const before = mutation.before.replaceAll('\n', newline);
  const after = mutation.after.replaceAll('\n', newline);
  const offset =
    mutation.occurrence === 'last' ? source.lastIndexOf(before) : source.indexOf(before);
  if (offset < 0) throw new Error(`${mutation.id}: mutation target missing`);
  if (mutation.occurrence !== 'last' && source.indexOf(before, offset + 1) >= 0)
    throw new Error(`${mutation.id}: mutation target ambiguous`);
  return source.slice(0, offset) + after + source.slice(offset + before.length);
}

const tests = [...new Set(FREEZE_MUTATIONS.flatMap((mutation) => mutation.tests))];
const baseline = runTests('baseline', tests);
if (baseline.exitCode !== 0 || baseline.infrastructureFailure || baseline.failedTests > 0)
  throw new Error(
    'Clean baseline failed; no mutations applied. See tasks/freeze-mutations/baseline.log',
  );
const results = [];
for (const mutation of FREEZE_MUTATIONS) {
  const path = resolve(root, mutation.file);
  const original = readFileSync(path);
  const mutant = replaceTarget(original.toString('utf8'), mutation);
  const result = {
    id: mutation.id,
    file: mutation.file,
    beforeSha256: sha(original),
    mutantSha256: sha(mutant),
  };
  try {
    writeFileSync(path, mutant);
    Object.assign(result, runTests(mutation.id, mutation.tests));
    result.killed =
      result.exitCode !== 0 && result.assertionFailures > 0 && !result.infrastructureFailure;
  } finally {
    writeFileSync(path, original);
    result.restoredSha256 = sha(readFileSync(path));
    result.restoredByteExact = result.beforeSha256 === result.restoredSha256;
    results.push(result);
    writeFileSync(
      resolve(output, 'summary.json'),
      JSON.stringify({ baseline, results }, null, 2) + '\n',
    );
  }
  console.log(
    `${result.id}: killed=${result.killed}, assertions=${result.assertionFailures}, restored=${result.restoredByteExact}`,
  );
}
process.exitCode = results.every((result) => result.killed && result.restoredByteExact) ? 0 : 1;

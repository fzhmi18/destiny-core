import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { resolve, relative } from 'node:path';
const require = createRequire(import.meta.resolve('tsup'));
const { build } = require('esbuild');
const root = resolve(import.meta.dirname, '..');
mkdirSync(resolve(root, 'tasks/audit'), { recursive: true });
await build({
  stdin: {
    contents: `export { required } from './packages/destiny-core/src/primitives/checked.ts';
      export { jinkoujueAnalysis, positionStrength } from './packages/destiny-core/src/systems/jinkoujue/rules.ts';`,
    resolveDir: root,
  },
  outfile: resolve(root, 'tasks/audit/checked.mjs'),
  bundle: true,
  platform: 'neutral',
  format: 'esm',
});
await build({
  stdin: {
    contents: `import * as core from './packages/destiny-core/dist/index.js';
  import { required } from './packages/destiny-core/src/primitives/checked.ts';
  import { jinkoujueAnalysis, positionStrength } from './packages/destiny-core/src/systems/jinkoujue/rules.ts';
  globalThis.DestinyWorkerCore = { ...core, required, jinkoujueAnalysis, positionStrength };`,
    resolveDir: root,
  },
  outfile: resolve(root, 'tasks/audit/browser-core.js'),
  bundle: true,
  platform: 'browser',
  format: 'esm',
  target: 'es2022',
  logLevel: 'silent',
});
const runs = [];
for (const mode of ['node', 'worker']) {
  const captureDir = resolve(root, 'tasks/audit', mode);
  mkdirSync(captureDir, { recursive: true });
  for (const file of readdirSync(captureDir)) {
    if (file.endsWith('.hashes.json')) unlinkSync(resolve(captureDir, file));
  }
  const result = spawnSync(
    process.execPath,
    [
      'node_modules/vitest/vitest.mjs',
      'run',
      '--maxWorkers=2',
      '--config',
      'vitest.audit.config.ts',
      '--reporter=json',
      '--outputFile',
      `tasks/audit/${mode}-tests.json`,
    ],
    {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, DESTINY_AUDIT_RUNTIME: mode },
      maxBuffer: 20_000_000,
    },
  );
  writeFileSync(resolve(root, `tasks/phase4-${mode}.log`), result.stdout + result.stderr);
  runs.push({ mode, exitCode: result.status });
}
const nodeReport = JSON.parse(readFileSync(resolve(root, 'tasks/audit/node-tests.json')));
const workerReport = JSON.parse(readFileSync(resolve(root, 'tasks/audit/worker-tests.json')));
const files = readdirSync(resolve(root, 'tasks/audit/node'))
  .filter((p) => p.endsWith('.hashes.json'))
  .sort();
const workerFiles = readdirSync(resolve(root, 'tasks/audit/worker'))
  .filter((p) => p.endsWith('.hashes.json'))
  .sort();
const mismatches = [];
if (JSON.stringify(files) !== JSON.stringify(workerFiles))
  mismatches.push('suite inventory differs');
const reportedFiles = (report) =>
  report.testResults
    .map((r) => encodeURIComponent(relative(root, r.name).replaceAll('\\', '/')) + '.hashes.json')
    .sort();
const reported = reportedFiles(nodeReport);
if (
  new Set(reported).size !== reported.length ||
  JSON.stringify(files) !== JSON.stringify(reported) ||
  JSON.stringify(workerFiles) !== JSON.stringify(reportedFiles(workerReport)) ||
  nodeReport.numTotalTests !== workerReport.numTotalTests
)
  mismatches.push('test report and captured hash inventory differ');
let count = 0;
for (const file of files) {
  if (!workerFiles.includes(file)) continue;
  const a = JSON.parse(readFileSync(resolve(root, 'tasks/audit/node', file)));
  const b = JSON.parse(readFileSync(resolve(root, 'tasks/audit/worker', file)));
  count += a.length;
  if (JSON.stringify(a) !== JSON.stringify(b)) mismatches.push(file);
}
const passed = runs.every((r) => r.exitCode === 0) && !mismatches.length && count > 0;
writeFileSync(
  resolve(root, 'tasks/audit/isomorphism.json'),
  JSON.stringify(
    {
      scope:
        'Every test suite run against compiled Node ESM and browser-platform bundle in an awaited async VM worker global; no process/require/Buffer in worker. No actual browser or worker thread claim.',
      runs,
      suites: files.length,
      reportedSuites: reported.length,
      capturedSuites: { node: files.length, worker: workerFiles.length },
      testsPerRuntime: nodeReport.numTotalTests,
      graphComparisons: count,
      mismatches,
      passed,
    },
    null,
    2,
  ) + '\n',
);
console.log(
  `Isomorphism: ${files.length}/${reported.length} suites captured per runtime, ${count} graph comparisons, ${mismatches.length} mismatched suites; passed=${passed}`,
);
if (!passed) process.exitCode = 1;

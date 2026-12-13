import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
mkdirSync(resolve(root, 'tasks/audit'), { recursive: true });
const results = [];
function run(name, args, cwd = root) {
  const result = spawnSync(process.execPath, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 30_000_000,
  });
  writeFileSync(
    resolve(root, `tasks/phase4-${name}.log`),
    (result.stdout ?? '') + (result.stderr ?? '') + (result.error ? String(result.error) : ''),
  );
  results.push({ name, exitCode: result.status, passed: result.status === 0 });
  console.log(`${name}: ${result.status === 0 ? 'PASS' : 'FAIL'}`);
  return result.status === 0;
}
const folders = readdirSync(resolve(root, 'packages')).sort((a, b) =>
  a === 'destiny-core' ? -1 : b === 'destiny-core' ? 1 : a < b ? -1 : 1,
);
let buildsPassed = true;
for (const folder of folders) {
  const cwd = resolve(root, 'packages', folder);
  if (!run(`build-${folder}`, [resolve(root, 'node_modules/tsup/dist/cli-default.js')], cwd))
    buildsPassed = false;
  run(`typecheck-${folder}`, [resolve(root, 'node_modules/typescript/bin/tsc'), '--noEmit'], cwd);
}
for (const [name, args] of [
  ['licenses', ['scripts/check-licenses.mjs']],
  ['zero-cjk', ['scripts/check-zero-cjk.mjs']],
  ['zero-corpus', ['scripts/check-zero-corpus.mjs']],
  ['lint', ['scripts/audit-lint.mjs']],
  [
    'format',
    [
      'node_modules/prettier/bin/prettier.cjs',
      '--check',
      'packages/**/*.{ts,json}',
      'scripts/**/*.mjs',
      '*.{mjs,ts,json}',
    ],
  ],
  ['coverage', ['node_modules/vitest/vitest.mjs', 'run', '--coverage']],
])
  run(name, args);
if (buildsPassed) {
  run('clause-links', ['scripts/check-clause-links.mjs']);
  run('cases', ['scripts/build-rag-cases.mjs']);
  run('case-reproducibility', ['scripts/audit-cases.mjs']);
  run('bundles', ['scripts/audit-bundles.mjs']);
  run('isomorphism', ['scripts/audit-isomorphism.mjs']);
  run('api', ['scripts/generate-api-docs.mjs']);
}
const passed = buildsPassed && results.every((r) => r.passed);
const pkg = JSON.parse(readFileSync(resolve(root, 'packages/destiny-core/package.json')));
writeFileSync(
  resolve(root, 'tasks/audit/release.json'),
  JSON.stringify(
    {
      targetVersion: pkg.version,
      published: false,
      passed,
      results,
    },
    null,
    2,
  ) + '\n',
);
console.log(`Release audit: ${passed ? 'PASS' : 'BLOCKED'}; no publication performed.`);
if (!passed) process.exitCode = 1;

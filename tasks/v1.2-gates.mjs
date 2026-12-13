import process from 'node:process';
import console from 'node:console';
import { spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
const results = [];
for (const [name, args] of [
  ['lint', ['node_modules/eslint/bin/eslint.js', '.', '--max-warnings=0']],
  ['audit-lint', ['scripts/audit-lint.mjs']],
  ['check-licenses', ['scripts/check-licenses.mjs']],
  ['check-zero-cjk', ['scripts/check-zero-cjk.mjs']],
  ['check-zero-corpus', ['scripts/check-zero-corpus.mjs']],
  ['check-clause-links', ['scripts/check-clause-links.mjs']],
  ['vitest', ['node_modules/vitest/vitest.mjs', 'run']],
  ['audit-cases', ['scripts/audit-cases.mjs']],
  ['audit-isomorphism', ['scripts/audit-isomorphism.mjs']],
]) {
  const r = spawnSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 50e6 });
  writeFileSync(`tasks/v1.2/${name}.log`, (r.stdout ?? '') + (r.stderr ?? ''));
  results.push({ name, exitCode: r.status });
  console.log(`${name}: ${r.status}`);
}
writeFileSync(
  'tasks/v1.2/gates.json',
  JSON.stringify(
    { build: JSON.parse(readFileSync('tasks/v1.2/build-results.json')), results },
    null,
    2,
  ),
);

import process from 'node:process';
import console from 'node:console';
import { spawnSync } from 'node:child_process';
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('tasks/v1.2', { recursive: true });
const results = [];
for (const pkg of [
  'destiny-core',
  ...readdirSync('packages').filter((p) => p !== 'destiny-core'),
]) {
  for (const [name, args] of [
    ['build', ['../../node_modules/tsup/dist/cli-default.js']],
    ['typecheck', ['../../node_modules/typescript/bin/tsc', '--noEmit']],
  ]) {
    const buildArgs =
      pkg === 'mcp-server' && name === 'build'
        ? [
            ...args,
            'src/index.ts',
            'src/bin.ts',
            'src/cli.ts',
            '--format',
            'esm',
            '--dts',
            '--clean',
          ]
        : args;
    const r = spawnSync(process.execPath, buildArgs, {
      cwd: `packages/${pkg}`,
      encoding: 'utf8',
      maxBuffer: 30e6,
    });
    writeFileSync(`tasks/v1.2/${name}-${pkg}.log`, (r.stdout ?? '') + (r.stderr ?? ''));
    results.push({ name: `${name}-${pkg}`, exitCode: r.status });
    console.log(`${name}-${pkg}: ${r.status}`);
  }
}
writeFileSync('tasks/v1.2/build-results.json', JSON.stringify(results, null, 2));

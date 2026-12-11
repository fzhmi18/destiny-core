import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const core = resolve(root, 'packages/destiny-core');
export const digest = (value) => createHash('sha256').update(value).digest('hex');
const normalized = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
export function engineFingerprint() {
  return {
    name: 'destiny-core',
    version: JSON.parse(normalized(resolve(core, 'package.json'))).version,
    coreSourceSha256: digest(
      readdirSync(resolve(core, 'src'), { recursive: true })
        .filter((p) => p.endsWith('.ts'))
        .sort()
        .map((p) => p.replaceAll('\\', '/') + '\n' + normalized(resolve(core, 'src', p)))
        .join('\n'),
    ),
    coreBuildConfigSha256: digest(normalized(resolve(core, 'tsup.config.ts'))),
    lockfileSha256: digest(normalized(resolve(root, 'pnpm-lock.yaml'))),
  };
}
export function compiledEngineDigest() {
  return digest(
    readdirSync(resolve(core, 'dist'), { recursive: true })
      .filter((p) => p.endsWith('.js'))
      .sort()
      .map((p) => p.replaceAll('\\', '/') + '\n' + normalized(resolve(core, 'dist', p)))
      .join('\n'),
  );
}

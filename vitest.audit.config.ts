import { defineConfig, mergeConfig } from 'vitest/config';
import base from './vitest.config.js';
import * as core from './packages/destiny-core/dist/index.js';

const exports = [...Object.keys(core), 'required', 'jinkoujueAnalysis', 'positionStrength'];
export default mergeConfig(
  base,
  defineConfig({
    plugins: [
      {
        name: 'destiny-audit-compiled-public-api',
        enforce: 'pre',
        transform(_code, id) {
          if (!id.replaceAll('\\', '/').includes('/packages/destiny-core/src/')) return;
          return exports
            .map((key) => `export const ${key} = globalThis.__destinyAuditApi.${key};`)
            .join('\n');
        },
      },
    ],
    test: {
      setupFiles: ['./scripts/audit-runtime-setup.mjs'],
      globals: true,
      coverage: { enabled: false },
    },
  }),
);

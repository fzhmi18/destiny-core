import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      'destiny-core/types': resolve(__dirname, 'packages/destiny-core/src/types/index.ts'),
      'destiny-core/kernel': resolve(__dirname, 'packages/destiny-core/src/kernel/index.ts'),
      'destiny-core/primitives': resolve(
        __dirname,
        'packages/destiny-core/src/primitives/index.ts',
      ),
      'destiny-core/graph/invariants': resolve(
        __dirname,
        'packages/destiny-core/src/graph/invariants/index.ts',
      ),
      'destiny-core/graph': resolve(__dirname, 'packages/destiny-core/src/graph/index.ts'),
      'destiny-core/plugin': resolve(__dirname, 'packages/destiny-core/src/plugin/index.ts'),
      'destiny-core/systems/bazi': resolve(
        __dirname,
        'packages/destiny-core/src/systems/bazi/index.ts',
      ),
      'destiny-core/projectors/kline': resolve(
        __dirname,
        'packages/destiny-core/src/projectors/kline/index.ts',
      ),
      'destiny-core/projectors/synastry': resolve(
        __dirname,
        'packages/destiny-core/src/projectors/synastry/index.ts',
      ),
      'destiny-core/projectors/naming': resolve(
        __dirname,
        'packages/destiny-core/src/projectors/naming/index.ts',
      ),
      'destiny-core/projectors/workbench': resolve(
        __dirname,
        'packages/destiny-core/src/projectors/workbench/index.ts',
      ),
      'destiny-core/projectors': resolve(
        __dirname,
        'packages/destiny-core/src/projectors/index.ts',
      ),
      'destiny-core': resolve(__dirname, 'packages/destiny-core/src/index.ts'),
      '@destiny-core/canon-zh': resolve(__dirname, 'packages/canon-zh/src/index.ts'),
      '@destiny-core/canon-en': resolve(__dirname, 'packages/canon-en/src/index.ts'),
      '@destiny-core/rag-cases': resolve(__dirname, 'packages/rag-cases/src/index.ts'),
      '@destiny-core/plugin-liuren': resolve(__dirname, 'packages/plugin-liuren/src/index.ts'),
      '@destiny-core/plugin-qizheng': resolve(__dirname, 'packages/plugin-qizheng/src/index.ts'),
      '@destiny-core/plugin-taiyi': resolve(__dirname, 'packages/plugin-taiyi/src/index.ts'),
    },
  },
  test: {
    include: ['packages/**/tests/**/*.test.ts', 'packages/**/__tests__/**/*.test.ts'],
    environment: 'node',
    benchmark: {
      include: ['packages/**/tests/**/*.bench.ts', 'packages/**/__tests__/**/*.bench.ts'],
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['packages/destiny-core/src/**/*.ts'],
      exclude: [
        'packages/destiny-core/src/**/index.ts',
        'packages/destiny-core/src/**/types.ts',
        'packages/destiny-core/src/**/*.types.ts',
        'packages/destiny-core/src/types/**/*.ts',
        'packages/destiny-core/src/systems/ziwei/**/*.ts',
        'packages/destiny-core/src/systems/astrology/**/*.ts',
        'packages/destiny-core/src/systems/liuyao/**/*.ts',
        'packages/destiny-core/src/systems/qimen/**/*.ts',
        'packages/destiny-core/src/systems/meihua/**/*.ts',
        'packages/destiny-core/src/systems/cards/**/*.ts',
        'packages/destiny-core/src/systems/almanac/**/*.ts',
        'packages/destiny-core/src/systems/fengshui/**/*.ts',
        'packages/destiny-core/src/synthesis/**/*.ts',
        'packages/destiny-core/src/verifier/**/*.ts',
      ],
      thresholds: {
        lines: 90,
        branches: 85,
      },
    },
  },
});

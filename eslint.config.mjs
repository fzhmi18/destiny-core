import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**', 'tasks/audit/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'warn',
    },
    files: ['**/*.ts', '**/*.mts', '**/*.mjs'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'max-lines': [
        'error',
        {
          max: 400,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
      'max-lines-per-function': [
        'warn',
        {
          max: 80,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
      complexity: ['error', 12],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['**/*.registry.ts', '**/registries/**/*.ts', '**/rules/**/*.ts'],
    rules: {
      'max-lines': [
        'warn',
        {
          max: 800,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
      complexity: ['error', 4],
    },
  },
  {
    files: [
      '**/*.test.*',
      '**/*.spec.*',
      '**/*.bench.*',
      '**/__tests__/**',
      '**/*.d.ts',
      '**/*.generated.*',
    ],
    rules: {
      'max-lines': 'off',
      'max-lines-per-function': 'off',
    },
  },
  {
    files: [
      'packages/destiny-core/src/**/*.ts',
      'packages/canon-zh/src/**/*.ts',
      'packages/canon-en/src/**/*.ts',
      'packages/plugin-liuren/src/**/*.ts',
      'packages/plugin-qizheng/src/**/*.ts',
      'packages/plugin-taiyi/src/**/*.ts',
      'packages/rag-cases/src/**/*.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['node:*', 'fs', 'path', 'crypto', 'os', 'child_process', 'stream', 'buffer'],
              message:
                'Runtime packages must be 100% isomorphic across Web Worker and Node.js (zero Node built-ins).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: {
        console: 'readonly',
        process: 'readonly',
        URL: 'readonly',
      },
    },
  },
);

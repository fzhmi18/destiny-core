import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
  treeshake: true,
  external: ['destiny-core', 'destiny-core/plugin', 'destiny-core/types', 'astronomy-engine'],
});

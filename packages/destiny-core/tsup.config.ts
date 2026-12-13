import { defineConfig } from 'tsup';
import { execFileSync } from 'node:child_process';
import process from 'node:process';

export default defineConfig({
  onSuccess: () => {
    execFileSync(process.execPath, ['../../scripts/stamp-core-build.mjs']);
  },
  entry: {
    'systems/bone-weight/index': 'src/systems/bone-weight/index.ts',
    'systems/kongming/index': 'src/systems/kongming/index.ts',
    'systems/zhuge/index': 'src/systems/zhuge/index.ts',
    'systems/temple-lots/index': 'src/systems/temple-lots/index.ts',
    // Force hashing into its own chunk so selective imports cannot retain calendar side effects.
    'internal/hash': 'src/kernel/hash-sha256.ts',
    'internal/overlay': 'src/graph/overlay-engine.ts',
    'internal/serializer': 'src/graph/serializer.ts',
    index: 'src/index.ts',
    'types/index': 'src/types/index.ts',
    'kernel/index': 'src/kernel/index.ts',
    'primitives/index': 'src/primitives/index.ts',
    'graph/index': 'src/graph/index.ts',
    'graph/invariants/index': 'src/graph/invariants/index.ts',
    'plugin/index': 'src/plugin/index.ts',
    'systems/bazi/index': 'src/systems/bazi/index.ts',
    'systems/ziwei/index': 'src/systems/ziwei/index.ts',
    'systems/astrology/index': 'src/systems/astrology/index.ts',
    'systems/liuyao/index': 'src/systems/liuyao/index.ts',
    'systems/qimen/index': 'src/systems/qimen/index.ts',
    'systems/meihua/index': 'src/systems/meihua/index.ts',
    'systems/cards/index': 'src/systems/cards/index.ts',
    'systems/xiaoliuren/index': 'src/systems/xiaoliuren/index.ts',
    'systems/jinkoujue/index': 'src/systems/jinkoujue/index.ts',
    'systems/huangji-jingshi/index': 'src/systems/huangji-jingshi/index.ts',
    'systems/wuyun-liuqi/index': 'src/systems/wuyun-liuqi/index.ts',
    'systems/almanac/index': 'src/systems/almanac/index.ts',
    'systems/mansion27/index': 'src/systems/mansion27/index.ts',
    'systems/fengshui/index': 'src/systems/fengshui/index.ts',
    'synthesis/index': 'src/synthesis/index.ts',
    'projectors/index': 'src/projectors/index.ts',
    'projectors/workbench/index': 'src/projectors/workbench/index.ts',
    'projectors/kline/index': 'src/projectors/kline/index.ts',
    'projectors/synastry/index': 'src/projectors/synastry/index.ts',
    'projectors/naming/index': 'src/projectors/naming/index.ts',
    'projectors/auspicious/index': 'src/projectors/auspicious/index.ts',
    'verifier/index': 'src/verifier/index.ts',
  },
  format: ['esm'],
  dts: true,
  clean: true,
  splitting: true,
  treeshake: true,
  sourcemap: true,
});

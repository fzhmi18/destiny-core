import { createRequire } from 'node:module';
import { Worker } from 'node:worker_threads';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import type { BuildOptions, BuildResult } from 'esbuild';
const require = createRequire(createRequire(import.meta.url).resolve('tsup'));
const { build } = require('esbuild') as { build(options: BuildOptions): Promise<BuildResult> };
const timeInput = {
  localIso: '2024-02-10T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 120,
  useTrueSolarTime: false,
};
type Api = typeof api;
function results(core: Api) {
  const time = core.resolveCanonicalTimeContext(timeInput);
  return [
    core.evaluateBoneWeight({ time, gender: 'female', leapMonthPolicy: 'split_at_15' }),
    core.evaluateKongming({ time, seed: 'worker' }),
    core.evaluateTempleLots({ time, templeId: 'ssgw', seed: 'worker' }),
    core.evaluateZhuge({
      time,
      characters: '天地人',
      adapter: {
        id: 'synthetic-worker-fixture',
        version: '1',
        source: {
          url: 'https://example.org/synthetic',
          edition: 'test only',
          license: 'original_synthesis',
          collationNote: 'Synthetic test values, not a dictionary.',
        },
        lookup: (c) => ({ 天: 4, 地: 6, 人: 2 })[c],
      },
    }),
    core.drawTarot({ spread: 'celtic', seed: 'worker' }),
    core.drawTarot({ spread: 'single', manualCards: [{ id: 78, reversed: true }] }),
    core.drawLenormand({ spread: 'nine', samples: [0, 0.9, 0.2, 0.8, 0.1, 0.7, 0.3, 0.6, 0.4] }),
    core.drawJiaziOracle({ spread: 'three', seed: 'worker' }),
    core.drawRunes({ spread: 'three', seed: 'worker' }),
    core.evaluateXiaoliuren({ time, mode: 'time' }),
    core.evaluateXiaoliuren({ time, mode: 'numbers', numbers: [9, 8, 7], rule: 'nine_palaces' }),
    core.evaluateJinkoujue({ time, mode: 'random', seed: 'worker' }),
    core.evaluateHuangjiJingshi({ time, mode: 'date' }),
    core.evaluateWuyunLiuqi({ time }),
  ];
}
it('matches exact JSON between Node and an actual Worker running the browser bundle', async () => {
  const entry = new URL('../src/index.ts', import.meta.url).pathname.replace(
    /^\/([A-Za-z]:)/u,
    '$1',
  );
  const output = await build({
    stdin: {
      contents: `import * as core from ${JSON.stringify(entry)}; globalThis.extendedCore = core;`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    platform: 'browser',
    format: 'esm',
    write: false,
  });
  const code = output.outputFiles?.[0]?.text;
  expect(code).toBeTruthy();
  // Node is used only as the worker transport; the core is independently browser-bundled.
  const worker = new Worker(
    `const { parentPort } = require('node:worker_threads');
    (async () => { ${code}
    parentPort.on('message', () => {
      const timeInput = ${JSON.stringify(timeInput)};
      parentPort.postMessage(JSON.stringify((${results.toString()})(globalThis.extendedCore)));
    }); })().catch(error => { throw error; });`,
    { eval: true },
  );
  try {
    const message = new Promise<string>((resolve, reject) => {
      worker.once('message', resolve);
      worker.once('error', reject);
    });
    worker.postMessage('run');
    expect(await message).toBe(JSON.stringify(results(api)));
  } finally {
    await worker.terminate();
  }
}, 30000);

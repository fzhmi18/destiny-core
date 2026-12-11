import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { TextEncoder, TextDecoder } from 'node:util';
import { gzipSync } from 'node:zlib';
import { executeDestinyDag, runInvariantChecks } from '../packages/destiny-core/dist/index.js';
import { taiyiPlugin, DEFAULT_TAIYI_PROFILE } from '../packages/plugin-taiyi/dist/index.js';
const require = createRequire(import.meta.resolve('tsup'));
const { build, version } = require('esbuild');
const root = resolve(import.meta.dirname, '..');
const bundle = await build({
  stdin: {
    contents: `import {executeDestinyDag,runInvariantChecks} from './packages/destiny-core/dist/index.js';
import {taiyiPlugin} from './packages/plugin-taiyi/dist/index.js';
export function run(payload) { const graph=executeDestinyDag({...payload,plugins:[taiyiPlugin]});
return {graph,checks:runInvariantChecks(graph,{plugins:[taiyiPlugin]})}; }`,
    resolveDir: root,
  },
  bundle: true,
  platform: 'browser',
  format: 'iife',
  globalName: 'TaiyiAudit',
  write: false,
  target: 'es2022',
});
const context = vm.createContext({ TextEncoder, TextDecoder });
vm.runInContext(new TextDecoder().decode(bundle.outputFiles[0].contents), context);
const profiles = ['year', 'month', 'day', 'hour', 'life_chart'].map((calcMode) => ({
  ...DEFAULT_TAIYI_PROFILE,
  calcMode,
}));
profiles.push({
  ...DEFAULT_TAIYI_PROFILE,
  epochSystem: 'jinjing_shijing',
  jinjingEpochBasis: 'siku_724_anchor',
});
profiles.push({ ...DEFAULT_TAIYI_PROFILE, epochSystem: 'custom_epoch', customEpochOffset: 0 });
const comparisons = [];
for (const mode of ['lite', 'full']) {
  for (const profile of profiles) {
    const payload = {
      time: {
        localIso: '2024-08-12T10:30:00',
        ianaTimeZone: 'Asia/Shanghai',
        latitudeDeg: 31.23,
        longitudeDeg: 121.47,
      },
      systemInputs: { taiyi: { gender: 'male' } },
      systemOptions: { taiyi: profile },
      mode,
    };
    const graph = executeDestinyDag({ ...payload, plugins: [taiyiPlugin] });
    const actual = { graph, checks: runInvariantChecks(graph, { plugins: [taiyiPlugin] }) };
    context.payloadJson = JSON.stringify(payload);
    const other = vm.runInContext(
      'JSON.stringify(TaiyiAudit.run(JSON.parse(payloadJson)))',
      context,
    );
    comparisons.push({
      mode,
      calcMode: profile.calcMode,
      epoch: profile.epochSystem,
      equal: JSON.stringify(actual) === other,
      invariantsPassed: actual.checks.passed,
    });
  }
}
const bundles = [];
for (const [name, symbol] of [
  ['plugin-liuren', 'liurenPlugin'],
  ['plugin-qizheng', 'qizhengPlugin'],
  ['plugin-taiyi', 'taiyiPlugin'],
]) {
  for (const selective of [false, true]) {
    const result = await build({
      stdin: {
        contents: `export ${selective ? `{${symbol}}` : '*'} from './packages/${name}/dist/index.js';`,
        resolveDir: root,
      },
      bundle: true,
      platform: 'browser',
      format: 'esm',
      target: 'es2022',
      minify: true,
      treeShaking: true,
      write: false,
      metafile: true,
    });
    const bytes = result.outputFiles[0].contents;
    bundles.push({
      name,
      selective,
      bytes: bytes.length,
      gzipBytes: gzipSync(bytes, { level: 9 }).length,
      thirdPartyInputs: Object.keys(result.metafile.inputs).filter((p) =>
        p.includes('node_modules/'),
      ),
    });
  }
}
const report = {
  esbuild: version,
  runtime:
    'Browser-platform bundle in isolated VM without process/require/Buffer; not a real browser or Worker',
  comparisons,
  bundles,
  passed: comparisons.every((c) => c.equal && c.invariantsPassed),
};
writeFileSync(
  resolve(root, 'tasks/phase5c-isomorphism-bundles.json'),
  JSON.stringify(report, null, 2) + '\n',
);
console.log(
  JSON.stringify({
    passed: report.passed,
    comparisons: comparisons.length,
    bundles: bundles.map(({ thirdPartyInputs: _inputs, ...rest }) => rest),
  }),
);
if (!report.passed) process.exitCode = 1;

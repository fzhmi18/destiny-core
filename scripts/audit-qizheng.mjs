import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { TextEncoder, TextDecoder } from 'node:util';
import { executeDestinyDag, runInvariantChecks } from '../packages/destiny-core/dist/index.js';
import { qizhengPlugin, DEFAULT_QIZHENG_PROFILE } from '../packages/plugin-qizheng/dist/index.js';
const require = createRequire(import.meta.resolve('tsup'));
const { build } = require('esbuild');
const root = resolve(import.meta.dirname, '..');
const bundle = await build({
  stdin: {
    contents: `import {executeDestinyDag,runInvariantChecks} from './packages/destiny-core/dist/index.js';
import {qizhengPlugin} from './packages/plugin-qizheng/dist/index.js';
export function run(payload) { const graph=executeDestinyDag({...payload,plugins:[qizhengPlugin]});
return {graph,checks:runInvariantChecks(graph,{plugins:[qizhengPlugin]})}; }`,
    resolveDir: root,
  },
  bundle: true,
  platform: 'browser',
  format: 'iife',
  globalName: 'QizhengAudit',
  write: false,
  target: 'es2022',
});
const context = vm.createContext({ TextEncoder, TextDecoder });
vm.runInContext(new TextDecoder().decode(bundle.outputFiles[0].contents), context);
const profiles = [
  DEFAULT_QIZHENG_PROFILE,
  { ...DEFAULT_QIZHENG_PROFILE, nodePolicy: 'mean_node', lilithPolicy: 'mean_apogee' },
  {
    ...DEFAULT_QIZHENG_PROFILE,
    ziqiEpochPolicy: 'custom_epoch',
    ziqiEpoch: {
      anchorUtcIso: '2000-01-01T12:00:00Z',
      anchorLongitudeDeg: 350,
      periodDays: 10227,
      source: 'synthetic audit anchor',
      calibrationStatus: 'custom',
    },
    limits: {
      ...DEFAULT_QIZHENG_PROFILE.limits,
      entryAgeYears: 13,
      startRule: 'explicit_entry_age',
    },
  },
];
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
      systemInputs: { qizheng: { gender: 'male', targetTransitYear: 2025 } },
      systemOptions: { qizheng: profile },
      mode,
    };
    const graph = executeDestinyDag({ ...payload, plugins: [qizhengPlugin] });
    const actual = { graph, checks: runInvariantChecks(graph, { plugins: [qizhengPlugin] }) };
    context.payloadJson = JSON.stringify(payload);
    const browserJson = vm.runInContext(
      'JSON.stringify(QizhengAudit.run(JSON.parse(payloadJson)))',
      context,
    );
    const equal = JSON.stringify(actual) === browserJson;
    comparisons.push({
      mode,
      policy: profile.nodePolicy,
      customEpoch: profile.ziqiEpoch !== null,
      equal,
      invariantsPassed: actual.checks.passed,
    });
  }
}
const legacyBefore = readFileSync(resolve(root, 'packages/rag-cases/data/cases.jsonl'), 'utf8');
const result = {
  runtime:
    'browser-platform bundle in isolated VM without process/require/Buffer; not a real browser/Worker',
  comparisons,
  legacyRows: legacyBefore.trim().split('\n').length,
  passed: comparisons.every((c) => c.equal && c.invariantsPassed),
};
writeFileSync(
  resolve(root, 'tasks/phase5b-isomorphism.json'),
  JSON.stringify(result, null, 2) + '\n',
);
console.log(JSON.stringify(result));
if (!result.passed) process.exitCode = 1;

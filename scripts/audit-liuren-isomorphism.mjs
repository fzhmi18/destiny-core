import { createRequire } from 'node:module';
import { createContext, runInContext } from 'node:vm';
import { TextEncoder, TextDecoder } from 'node:util';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { liurenPlugin } from '../packages/plugin-liuren/dist/index.js';
import { executeDestinyDag, serializeDestinyGraph } from '../packages/destiny-core/dist/index.js';

const require = createRequire(import.meta.resolve('tsup'));
const { build } = require('esbuild');
const root = resolve(import.meta.dirname, '..');
const bundle = await build({
  stdin: {
    contents: `
export { liurenPlugin } from './packages/plugin-liuren/dist/index.js';
export { executeDestinyDag, serializeDestinyGraph } from './packages/destiny-core/dist/index.js';`,
    resolveDir: root,
  },
  bundle: true,
  write: false,
  platform: 'browser',
  format: 'iife',
  globalName: 'LiurenAudit',
  target: 'es2022',
  logLevel: 'silent',
});
const code = bundle.outputFiles[0].text;
const context = createContext({ TextEncoder, TextDecoder });
runInContext(code, context);
const browser = context.LiurenAudit;
const profiles = ['zhongqi_solar_term', 'true_sun_longitude'].flatMap((monthGeneralPolicy) =>
  ['depth_then_mengzhongji', 'mengzhongji_direct'].flatMap((shehaiPolicy) =>
    ['jia_wu_geng_niu_yang', 'jia_yang_wu_geng_niu'].flatMap((noblemanSong) =>
      ['mao_you_fixed', 'local_sunrise_sunset'].map((dayNightBoundary) => ({
        monthGeneralPolicy,
        shehaiPolicy,
        noblemanSong,
        dayNightBoundary,
      })),
    ),
  ),
);
let comparisons = 0;
for (const profile of profiles)
  for (const mode of ['full', 'lite']) {
    const params = {
      time: {
        localIso: '2024-08-12T10:30:00',
        ianaTimeZone: 'Asia/Shanghai',
        latitudeDeg: 31.23,
        longitudeDeg: 121.47,
      },
      mode,
      questionDomain: 'wealth_investment',
      seed: 'liuren:isomorphism:v1',
      systemInputs: {
        liuren: {
          casting: { kind: 'lot' },
          timingHorizonDays: 12,
          participant: { gender: 'male', birthYearGanzhiIndex: 0, nominalAge: 41 },
        },
      },
      systemOptions: { liuren: profile },
    };
    const a = serializeDestinyGraph(executeDestinyDag({ ...params, plugins: [liurenPlugin] }));
    const b = browser.serializeDestinyGraph(
      browser.executeDestinyDag({ ...params, plugins: [browser.liurenPlugin] }),
    );
    if (a !== b)
      throw new Error(`Node/browser bundle mismatch: ${JSON.stringify(profile)} ${mode}`);
    comparisons++;
  }
const nodeGlobalsAbsent = runInContext(
  'typeof process === "undefined" && typeof require === "undefined" && typeof Buffer === "undefined"',
  context,
);
const report = {
  schemaVersion: '1.0',
  passed: nodeGlobalsAbsent && comparisons === 32,
  comparisons,
  nodeGlobalsAbsent,
  browserBundleSha256: createHash('sha256').update(code).digest('hex'),
  scope:
    'Compiled Node ESM vs browser-platform IIFE in an isolated VM with no Node globals. Not an actual browser or worker-thread claim.',
};
writeFileSync(
  resolve(root, 'tasks/phase5a-isomorphism.json'),
  JSON.stringify(report, null, 2) + '\n',
);
console.log(JSON.stringify(report));
if (!report.passed) process.exitCode = 1;

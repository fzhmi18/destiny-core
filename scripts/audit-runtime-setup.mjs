import { createContext, runInContext } from 'node:vm';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import { TextEncoder, TextDecoder } from 'node:util';
import { afterAll, expect } from 'vitest';
import * as native from '../packages/destiny-core/dist/index.js';
import * as testInternals from '../tasks/audit/checked.mjs';

const root = resolve(import.meta.dirname, '..');
const mode = process.env.DESTINY_AUDIT_RUNTIME ?? 'node';
let api = { ...native, ...testInternals };
if (mode === 'worker') {
  const sandbox = {
    console,
    TextEncoder,
    TextDecoder,
    Intl,
    Date,
    Map,
    Set,
    Error,
    TypeError,
    RangeError,
    SyntaxError,
    URIError,
    Number,
    Math,
    JSON,
  };
  sandbox.self = sandbox;
  const context = createContext(sandbox);
  const browserCode = readFileSync(resolve(root, 'tasks/audit/browser-core.js'), 'utf8');
  await runInContext(`(async () => { ${browserCode} })()`, context);
  api = context.DestinyWorkerCore;
  if (
    runInContext('typeof process + ":" + typeof require + ":" + typeof Buffer', context) !==
    'undefined:undefined:undefined'
  )
    throw new Error('Simulated worker leaked Node globals.');
}
const hashes = [];
globalThis.__destinyAuditApi = new Proxy(api, {
  get(target, name) {
    const original = target[name];
    if (
      typeof original !== 'function' ||
      !['executeDestinyDag', 'executePhase2Dag', 'executePhase3Dag', 'applyRuleOverlay'].includes(
        name,
      )
    )
      return original;
    return (...args) => {
      const result = original(...args);
      hashes.push({ function: name, graphHash: result.graphHash });
      return result;
    };
  },
});
afterAll(() => {
  const suite = encodeURIComponent(
    relative(root, expect.getState().testPath).replaceAll('\\', '/'),
  );
  mkdirSync(resolve(root, 'tasks/audit', mode), { recursive: true });
  writeFileSync(resolve(root, 'tasks/audit', mode, suite + '.hashes.json'), JSON.stringify(hashes));
});

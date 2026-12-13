import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import {
  executePhase2Dag,
  executePhase3Dag,
  executeDestinyDag,
} from '../packages/destiny-core/dist/index.js';
import { liurenPlugin } from '../packages/plugin-liuren/dist/index.js';
import { qizhengPlugin } from '../packages/plugin-qizheng/dist/index.js';
import { taiyiPlugin } from '../packages/plugin-taiyi/dist/index.js';
const baselineUrl = new URL('../tasks/v1.3-part1/legacy-hashes.json', import.meta.url);
const time = {
  localIso: '2024-06-21T15:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 120,
};
const rows = [];
const add = (id, graph) =>
  rows.push({
    ...(id === undefined ? {} : { id }),
    hash: graph.graphHash,
    systems: graph.activeSystems,
  });
add('phase2', executePhase2Dag({ time, gender: 'female' }));
for (const spread of [
  'timeline',
  'celtic_cross',
  'choice',
  'relationship_mirror',
  'lenormand_3',
  'lenormand_5',
  'lenormand_9',
  'grand_tableau',
]) {
  add(
    spread,
    executePhase3Dag({
      time,
      seed: 'legacy-v1.2',
      questionDomain: 'general_inquiry',
      systems: {
        liuyao: { cast: { method: 'rng' } },
        qimen: {},
        meihua: { cast: { method: 'numbers', upper: 1, lower: 8, moving: 1 } },
        cards: { spread },
        fengshui: { sittingDegrees: 0 },
        almanac: true,
      },
    }),
  );
}
for (const plugin of [liurenPlugin, qizhengPlugin, taiyiPlugin])
  add(
    plugin.id,
    executeDestinyDag({
      time,
      questionDomain: 'general_inquiry',
      plugins: [plugin],
      systemInputs: { qizheng: { gender: 'female' } },
    }),
  );
const cases = ['cases.jsonl'].flatMap((file) =>
  readFileSync(new URL(`../packages/rag-cases/data/${file}`, import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((line) => {
      const row = JSON.parse(line);
      return { id: row.caseId, hash: row.graphHash };
    }),
);
assert.equal(cases.length, 194);
const result = { graphs: rows, cases };
// Capture allowed only when the file does not exist; normal runs never replace a baseline.
if (process.argv.includes('--capture'))
  writeFileSync(baselineUrl, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(result, JSON.parse(readFileSync(baselineUrl, 'utf8')));
console.log(`Legacy hashes: ${rows.length} graphs; ${cases.length} frozen cases; exact equality.`);

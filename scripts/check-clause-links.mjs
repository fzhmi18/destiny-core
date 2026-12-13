import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { createCanonZhLoader } from '../packages/canon-zh/dist/index.js';
import { createCanonEnLoader } from '../packages/canon-en/dist/index.js';
import {
  executeDestinyDag,
  executePhase2Dag,
  executePhase3Dag,
} from '../packages/destiny-core/dist/index.js';
import { liurenPlugin } from '../packages/plugin-liuren/dist/index.js';
import { qizhengPlugin } from '../packages/plugin-qizheng/dist/index.js';
import { taiyiPlugin } from '../packages/plugin-taiyi/dist/index.js';

const root = resolve(import.meta.dirname, '..');
const zh = createCanonZhLoader();
const en = createCanonEnLoader();
const zhKeys = new Set(zh.keys());
const enKeys = new Set(en.keys());
// Orphans mean entries without a bilingual counterpart. Unused public canon entries
// are valid: a finite runtime sample cannot exercise every supported combination.
const orphans = [...zhKeys]
  .filter((key) => !enKeys.has(key))
  .concat([...enKeys].filter((key) => !zhKeys.has(key)));
const emitted = new Set();
const failures = [];
function check(key, location) {
  emitted.add(key);
  if (!zh.lookup(key) || !en.lookup(key)) failures.push(`${location}: ${key}`);
}
function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = resolve(dir, item.name);
    if (item.isDirectory()) return sourceFiles(path);
    return path.endsWith('.ts') ? [path] : [];
  });
}
function literalKeys(node, file) {
  if (ts.isStringLiteralLike(node) && /^[a-z]+:[\w.]+$/u.test(node.text)) {
    check(node.text, file);
  }
  ts.forEachChild(node, (child) => literalKeys(child, file));
}
function scanNode(node, file) {
  if (
    ts.isPropertyAssignment(node) &&
    /(?:clauseKeys?|alternativeEffectSummaryKey)$/iu.test(node.name.getText())
  ) {
    literalKeys(node.initializer, file);
  }
  ts.forEachChild(node, (child) => scanNode(child, file));
}
for (const pkg of ['destiny-core', 'plugin-liuren', 'plugin-qizheng', 'plugin-taiyi']) {
  for (const file of sourceFiles(resolve(root, 'packages', pkg, 'src'))) {
    scanNode(
      ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true),
      file,
    );
  }
}
function inspect(value, location) {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (/(?:clauseKeys?|alternativeEffectSummaryKey)$/iu.test(key)) {
      for (const clause of Array.isArray(child) ? child : [child]) {
        if (typeof clause === 'string') check(clause, location);
      }
    } else inspect(child, location);
  }
}
const systems = new Set();
function inspectGraph(graph) {
  for (const node of graph.nodes) systems.add(node.systemId);
  inspect(graph, graph.graphHash);
}
const dates = ['2024-02-11T13:03:00', '2024-06-21T15:00:00', '2024-11-03T01:30:00'];
for (const localIso of dates) {
  const time = { localIso, ianaTimeZone: 'Asia/Shanghai', latitudeDeg: 31.23, longitudeDeg: 120 };
  inspectGraph(executePhase2Dag({ time, gender: 'female' }));
  inspectGraph(
    executePhase3Dag({
      time,
      questionDomain: 'general_inquiry',
      systems: {
        liuyao: { cast: { method: 'rng' } },
        qimen: {},
        meihua: { cast: { method: 'numbers', upper: 1, lower: 8, moving: 1 } },
        cards: { spread: 'timeline' },
        fengshui: { sittingDegrees: 0 },
        almanac: true,
      },
    }),
  );
  for (const plugin of [liurenPlugin, qizhengPlugin, taiyiPlugin]) {
    inspectGraph(
      executeDestinyDag({
        time,
        questionDomain: 'general_inquiry',
        plugins: [plugin],
        systemInputs: { qizheng: { gender: 'female' } },
      }),
    );
  }
}
const expected = [
  'bazi',
  'ziwei',
  'astrology',
  'liuyao',
  'qimen',
  'meihua',
  'cards',
  'fengshui',
  'almanac',
  'liuren',
  'qizheng',
  'taiyi',
];
assert.ok(
  expected.every((id) => systems.has(id)),
  'All twelve engines must execute',
);
console.log(
  `Clause links: engines=12/12; checked=${emitted.size}; deadLinks=${failures.length}; orphanKeys=${orphans.length}; bilingualKeys=${zhKeys.size}/${enKeys.size}`,
);
if (failures.length || orphans.length) {
  console.error([...failures, ...orphans].join('\n'));
  process.exitCode = 1;
}

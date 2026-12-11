import assert from 'node:assert/strict';
import { executeDestinyDag } from '../packages/destiny-core/dist/graph/index.js';
import { baziPlugin } from '../packages/destiny-core/dist/systems/bazi/index.js';
import { projectBaziKline } from '../packages/destiny-core/dist/projectors/kline/index.js';
import { runInvariantChecks } from '../packages/destiny-core/dist/graph/invariants/index.js';
import { packEvidence } from '../packages/destiny-core/dist/verifier/index.js';

const graph = executeDestinyDag({
  time: {
    localIso: '1990-05-18T10:30:00',
    ianaTimeZone: 'Asia/Shanghai',
    latitudeDeg: 31.2304,
    longitudeDeg: 121.4737,
  },
  mode: 'full',
  plugins: [baziPlugin],
  systemInputs: { bazi: { gender: 'male' } },
});
const full = projectBaziKline(graph, { mode: 'full', startAge: 0, endAge: 100 });
const lite = projectBaziKline(graph, { mode: 'lite', startAge: 0, endAge: 100 });
const nodes = new Set(graph.nodes.map((n) => n.nodeId));
const edges = new Set(graph.edges.map((e) => e.edgeId));
let danglingNodes = 0,
  danglingEdges = 0,
  evidenceHits = 0;
for (const bar of full.annualBars) {
  assert.ok(bar.provenance);
  const trace = bar.provenance;
  danglingNodes += trace.traceNodeIds.filter((id) => !nodes.has(id)).length;
  danglingEdges += trace.traceEdgeIds.filter((id) => !edges.has(id)).length;
  const ids = [...trace.traceNodeIds, ...trace.traceEdgeIds];
  const pack = packEvidence(graph, ids);
  const packed = new Set([...pack.nodes.map((n) => n.nodeId), ...pack.edges.map((e) => e.edgeId)]);
  for (const id of ids) {
    assert.ok(packed.has(id), `Evidence did not include ${id}`);
    evidenceHits++;
  }
}
assert.equal(danglingNodes, 0);
assert.equal(danglingEdges, 0);
assert.deepEqual(
  full.annualBars.map(({ provenance: _p, ...bar }) => bar),
  lite.annualBars,
);
assert.ok(runInvariantChecks(graph, { klineSeries: [full] }).passed);
console.log(
  `[KLINE TRACE PASSED] ${full.annualBars.length} bars; danglingNodes=${danglingNodes}; danglingEdges=${danglingEdges}; evidenceHits=${evidenceHits}; lite/full numerical equality=true; L5=PASS`,
);

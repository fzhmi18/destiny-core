import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  buildLiurenChart,
  DEFAULT_LIUREN_PROFILE,
  BIFA_REGISTRY,
  LIUREN_PATTERN_REGISTRY,
  arrangeGenerals,
} from '../packages/plugin-liuren/dist/index.js';

function auditPolicy(shehaiPolicy) {
  const counts = {};
  let charts = 0;
  for (let day = 0; day < 60; day++)
    for (let offset = 0; offset < 12; offset++) {
      const c = buildLiurenChart(day, offset, { ...DEFAULT_LIUREN_PROFILE, shehaiPolicy });
      if (new Set(c.heaven).size !== 12 || c.heaven.some((b, i) => c.earth[b] !== i))
        throw new Error('Plate bijection failure');
      if (
        c.transmission.branches.length !== 3 ||
        c.transmission.branches.some((b) => b < 0 || b > 11)
      )
        throw new Error('Invalid transmission');
      auditGenerals(c);
      counts[c.transmission.method] = (counts[c.transmission.method] ?? 0) + 1;
      charts++;
    }
  if (Object.keys(counts).length !== 9 || counts.fuyin !== 60 || counts.fanyin !== 60)
    throw new Error('Nine methods incomplete');
  return { shehaiPolicy, charts, methodCounts: counts, passed: true };
}
function auditGenerals(chart) {
  for (const noblemanSong of ['jia_wu_geng_niu_yang', 'jia_yang_wu_geng_niu'])
    for (const daytime of [true, false]) {
      const generals = arrangeGenerals(
        { ...chart, profile: { ...chart.profile, noblemanSong } },
        daytime,
      );
      if (new Set(generals.byHeaven).size !== 12) throw new Error('General permutation failure');
    }
}
const report = {
  schemaVersion: '1.0',
  policies: ['depth_then_mengzhongji', 'mengzhongji_direct'].map(auditPolicy),
  bifa: {
    registered: BIFA_REGISTRY.length,
    structuralPredicates: BIFA_REGISTRY.filter((r) => r.when.op !== 'context_required').length,
    contextRequired: BIFA_REGISTRY.filter((r) => r.when.op === 'context_required').map(
      (r) => r.number,
    ),
  },
  derivativePatterns: LIUREN_PATTERN_REGISTRY.length,
  scope:
    'Exhaustive structural checks are not an independent historical oracle. See the independently transcribed Zhinan regression tests.',
};
writeFileSync(
  resolve(import.meta.dirname, '../tasks/phase5a-exhaustive.json'),
  JSON.stringify(report, null, 2) + '\n',
);
console.log(JSON.stringify(report));

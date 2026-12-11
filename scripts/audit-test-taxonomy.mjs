import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');

/**
 * Explicit taxonomy of every test file in the monorepo into exactly one of 3 categories:
 * 1. structural_invariant: DAG topology, invariants, boundaries, algebra, license/corpus/lint contracts
 * 2. upstream_adapter_regression: upstream library / ephemeris / calendar / iztro / caelus / xuankong / tyme4ts regression
 * 3. independent_classical_golden: independent classical theory & verifiable domain golden suites
 */
const TAXONOMY = {
  // === Independent Classical Golden Suites ===
  'packages/destiny-core/tests/bazi-golden-200.test.ts': 'independent_classical_golden',
  'packages/destiny-core/tests/golden-extreme-cases.test.ts': 'independent_classical_golden',
  'packages/destiny-core/tests/qimen-golden-classical.test.ts': 'independent_classical_golden',
  'packages/destiny-core/tests/auspicious-golden-classical.test.ts': 'independent_classical_golden',
  'packages/destiny-core/tests/fengshui-golden-classical.test.ts': 'independent_classical_golden',
  'packages/destiny-core/tests/ziwei-golden-classical.test.ts': 'independent_classical_golden',
  'packages/destiny-core/tests/astrology-golden-classical.test.ts': 'independent_classical_golden',
  'packages/destiny-core/tests/phase3-classical-reference.test.ts': 'independent_classical_golden',
  'packages/plugin-liuren/tests/classical.test.ts': 'independent_classical_golden',
  'packages/plugin-qizheng/tests/golden.test.ts': 'independent_classical_golden',
  'packages/plugin-qizheng/tests/qizheng-golden-classical.test.ts': 'independent_classical_golden',
  'packages/plugin-taiyi/tests/golden.test.ts': 'independent_classical_golden',
  'packages/plugin-taiyi/tests/classical-strategy.test.ts': 'independent_classical_golden',
  'packages/rag-cases/tests/cases.test.ts': 'independent_classical_golden',

  // === Upstream Adapter & Ephemeris Regression Tests ===
  'packages/destiny-core/tests/calendar-validation.test.ts': 'upstream_adapter_regression',
  'packages/destiny-core/tests/phase2-reference-160.test.ts': 'upstream_adapter_regression',
  'packages/destiny-core/tests/ziwei-phase2.test.ts': 'upstream_adapter_regression',
  'packages/destiny-core/tests/astrology-phase2.test.ts': 'upstream_adapter_regression',
  'packages/destiny-core/tests/qizheng-ephemeris.test.ts': 'upstream_adapter_regression',
  'packages/plugin-qizheng/tests/astronomy.test.ts': 'upstream_adapter_regression',

  // === Structural, Invariant & Property Tests ===
  'packages/destiny-core/tests/astrology-topology.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/auspicious-phase3.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/bazi-dag-projectors-canon.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/casting-phase3.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/dag-graph-plugin.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/environment-phase3.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/fengshui-sprint-b.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/integration-phase3.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/kernel-invariants.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/license-policy.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/liuyao-phase3.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/overlay-phase4.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/phase2-dynamic-contracts.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/phase2-integration.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/phase3-audit.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/phase3-boundaries.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/primitives-algebra.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/qimen-phase3.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/qimen-sprint-b.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/sprint-b-canon.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/synthesis-phase2.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/verifier-phase2.test.ts': 'structural_invariant',
  'packages/destiny-core/tests/verifier-semantic-facts.test.ts': 'structural_invariant',
  'packages/plugin-liuren/tests/boundaries.test.ts': 'structural_invariant',
  'packages/plugin-liuren/tests/integration.test.ts': 'structural_invariant',
  'packages/plugin-liuren/tests/liuren.test.ts': 'structural_invariant',
  'packages/plugin-liuren/tests/rag.test.ts': 'structural_invariant',
  'packages/plugin-liuren/tests/rules.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/boundaries.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/canon-rag.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/chart.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/dignities-default.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/event-search.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/integration.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/limits.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/profile.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/relations.test.ts': 'structural_invariant',
  'packages/plugin-qizheng/tests/sprint-b-defaults.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/accumulation.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/canon-rag.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/chart.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/compound.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/doors-strategy.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/geometry.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/huayao.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/integration.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/invariants.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/life-chart-integration.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/life.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/rendao-accumulation.test.ts': 'structural_invariant',
  'packages/plugin-taiyi/tests/rendao-completion.test.ts': 'structural_invariant',
};

function findTestFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) findTestFiles(full, out);
    else if (entry.name.endsWith('.test.ts')) out.push(relative(ROOT, full).replaceAll('\\', '/'));
  }
  return out.sort();
}

const discovered = findTestFiles(resolve(ROOT, 'packages'));
const unclassified = discovered.filter((f) => !(f in TAXONOMY));
const stale = Object.keys(TAXONOMY).filter((f) => !discovered.includes(f));

const countsByCategory = {
  structural_invariant: { files: 0, tests: 0, fileList: [] },
  upstream_adapter_regression: { files: 0, tests: 0, fileList: [] },
  independent_classical_golden: { files: 0, tests: 0, fileList: [] },
};

// Optional vitest JSON report integration if tasks/audit/node-tests.json exists
const testCountsByFile = new Map();
try {
  const report = JSON.parse(readFileSync(resolve(ROOT, 'tasks/audit/node-tests.json'), 'utf8'));
  for (const r of report.testResults ?? []) {
    const rel = relative(ROOT, r.name).replaceAll('\\', '/');
    testCountsByFile.set(rel, (r.assertionResults ?? []).length);
  }
} catch {
  // Report not yet generated
}

for (const file of discovered) {
  const cat = TAXONOMY[file];
  if (!cat) continue;
  countsByCategory[cat].files += 1;
  countsByCategory[cat].tests += testCountsByFile.get(file) ?? 0;
  countsByCategory[cat].fileList.push(file);
}

const passed = unclassified.length === 0 && stale.length === 0;
mkdirSync(resolve(ROOT, 'tasks/audit'), { recursive: true });
writeFileSync(
  resolve(ROOT, 'tasks/audit/test-taxonomy.json'),
  JSON.stringify(
    {
      passed,
      totalFiles: discovered.length,
      unclassified,
      stale,
      categories: countsByCategory,
    },
    null,
    2,
  ) + '\n',
);
console.log(
  `Test taxonomy: ${discovered.length} files classified (structural=${countsByCategory.structural_invariant.files}, upstream=${countsByCategory.upstream_adapter_regression.files}, golden=${countsByCategory.independent_classical_golden.files}); passed=${passed}`,
);
if (!passed) {
  console.error({ unclassified, stale });
  process.exitCode = 1;
}

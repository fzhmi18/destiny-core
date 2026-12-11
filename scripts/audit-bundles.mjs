import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
const require = createRequire(import.meta.resolve('tsup'));
const { build, version } = require('esbuild');
const root = resolve(import.meta.dirname, '..');
const core = resolve(root, 'packages/destiny-core');
const pkg = JSON.parse(readFileSync(resolve(core, 'package.json')));
const probes = {
  '.': 'sha256Hex',
  './types': 'minConfidence',
  './kernel': 'sha256Hex',
  './primitives': 'deriveShishen',
  './graph': 'applyRuleOverlay',
  './graph/invariants': 'runInvariantChecks',
  './plugin': 'createPluginRegistry',
  './systems/bazi': 'evaluateB1NatalChart',
  './systems/ziwei': 'adaptIztro',
  './systems/astrology': 'planetLongitude',
  './systems/liuyao': 'evaluateLiuyao',
  './systems/qimen': 'evaluateQimen',
  './systems/meihua': 'evaluateMeihua',
  './systems/cards': 'drawCards',
  './systems/almanac': 'evaluateAlmanac',
  './systems/fengshui': 'evaluateFengshui',
  './synthesis': 'synthesizeEvidence',
  './projectors': 'projectBaziKline',
  './projectors/workbench': 'projectMasterWorkbench',
  './projectors/kline': 'projectBaziKline',
  './projectors/synastry': 'projectBaziSynastry',
  './projectors/naming': 'recommendNamingProfile',
  './projectors/auspicious': 'projectAuspicious',
  './verifier': 'verifyAiClaims',
};
async function measure(path, symbol) {
  const result = await build({
    stdin: {
      contents: symbol
        ? `export { ${symbol} } from ${JSON.stringify(path)};`
        : `export * from ${JSON.stringify(path)};`,
      resolveDir: root,
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    metafile: true,
    treeShaking: true,
    logLevel: 'silent',
  });
  const output = result.outputFiles[0].contents;
  const inputs = Object.entries(Object.values(result.metafile.outputs)[0].inputs)
    .filter(([, info]) => info.bytesInOutput > 0)
    .map(([path]) => path.replaceAll('\\', '/'));
  const thirdParty = [
    ...new Set(
      inputs.flatMap((p) => {
        const suffix = p.split('/node_modules/').at(-1);
        return p.includes('node_modules/') && suffix
          ? [
              suffix.startsWith('@')
                ? suffix.split('/').slice(0, 2).join('/')
                : suffix.split('/')[0],
            ]
          : [];
      }),
    ),
  ].sort();
  return {
    minifiedBytes: output.length,
    gzipBytes: gzipSync(output, { level: 9 }).length,
    thirdParty,
    warnings: [...new Set(result.warnings.map((w) => w.text))],
  };
}
const rows = [];
for (const [subpath, entry] of Object.entries(pkg.exports)) {
  const file = resolve(core, entry.import);
  const symbol = probes[subpath];
  if (!symbol) throw new Error(`Missing selective import audit: ${subpath}`);
  rows.push({
    subpath,
    namespace: await measure(file),
    selectiveSymbol: symbol,
    selective: await measure(file, symbol),
  });
}
const isolated = rows.filter((r) =>
  ['.', './types', './kernel', './primitives', './graph', './plugin'].includes(r.subpath),
);
const violations = isolated.filter((r) =>
  r.selective.thirdParty.some((p) => ['iztro', 'caelus', '@soul-atelier/xuankong'].includes(p)),
);
for (const row of rows.filter((r) => r.selectiveSymbol === 'sha256Hex'))
  if (row.selective.thirdParty.length) violations.push(row);
const overlayProbe = rows.find((r) => r.subpath === './graph');
if (overlayProbe.selective.thirdParty.some((p) => p !== 'zod')) violations.push(overlayProbe);
mkdirSync(resolve(root, 'tasks/audit'), { recursive: true });
writeFileSync(
  resolve(root, 'tasks/audit/bundles.json'),
  JSON.stringify(
    {
      esbuild: version,
      target: 'browser/es2022/esm',
      gzipLevel: 9,
      scope:
        'Published dist, fully bundled dependencies; namespace and one selective public symbol per subpath.',
      passed: !violations.length,
      violations,
      rows,
    },
    null,
    2,
  ) + '\n',
);
writeFileSync(
  resolve(root, 'docs/BUNDLE_SIZES.md'),
  '# Browser bundle audit\n\nBytes; dependencies included; minified ESM, gzip level 9.\n\n' +
    '| Subpath | Namespace min / gzip | Selective export | Min / gzip |\n|---|---:|---|---:|\n' +
    rows
      .map(
        (r) =>
          `| \`${r.subpath}\` | ${r.namespace.minifiedBytes} / ${r.namespace.gzipBytes} | \`${r.selectiveSymbol}\` | ${r.selective.minifiedBytes} / ${r.selective.gzipBytes} |`,
      )
      .join('\n') +
    '\n',
);
console.log(`Audited ${rows.length} subpaths; ${violations.length} selective coupling violations.`);
if (violations.length) process.exitCode = 1;

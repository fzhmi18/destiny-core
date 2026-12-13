import { readFileSync, readdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
const root = resolve(import.meta.dirname, '..');
const gate = spawnSync(process.execPath, [join(root, 'scripts/check-licenses.mjs')], { stdio: 'inherit' });
if (gate.status !== 0) process.exit(gate.status ?? 1);
const report = JSON.parse(readFileSync(join(root, 'tasks/audit/licenses.json'), 'utf8'));
let notices = '# Third-party production notices\n\nFirst-party dual licensing does not replace upstream licenses. The following installed production closure includes optional runtime peers. Each upstream notice is preserved verbatim below; public-domain corpus source ledgers remain applicable. Versions reflect the lockfile and installed packages at generation time.\n\n';
for (const pkg of report.production.packages) {
  const folder = dirname(resolve(root, pkg.packagePath));
  const files = readdirSync(folder).filter((name) => /^(licen[cs]e|copying|notice|copyright|authors)([.-]|$)/i.test(name));
  if (pkg.id === 'astronomy-engine@2.1.19' && !files.length) {
    const header = readFileSync(join(folder, 'astronomy.js'), 'utf8').split('*/')[0] + '*/';
    notices += '\n## ' + pkg.id + '\n\nLicense: MIT\n\n\x60\x60\x60text\n' + header + '\n\x60\x60\x60\n';
    continue;
  }
  if (pkg.id === 'caelus@0.26.0' && !files.length) {
    notices += '\n## ' + pkg.id + '\n\nLicense: MIT\n\nSource: https://github.com/heavyblotto/caelus/blob/a16db973ccad6d46433f28fb2c22fe3e173cdf8a/LICENSE\n\n\x60\x60\x60text\n' + readFileSync(join(root, 'docs/legal/upstream/caelus-0.26.0-LICENSE'), 'utf8') + '\n\x60\x60\x60\n';
    continue;
  }
  if (!files.length) throw new Error(`Missing upstream license text: ${pkg.id}`);
  notices += `## ${pkg.id}\n\nLicense: ${pkg.license}\n\n`;
  for (const file of files) {
    notices += `### ${file}\n\n\`\`\`text\n${readFileSync(join(folder, file), 'utf8')}\n\`\`\`\n\n`;
  }
}
writeFileSync(join(root, 'THIRD_PARTY_NOTICES.md'), notices);
for (const pkg of readdirSync(join(root, 'packages'))) {
  for (const file of ['LICENSE', 'LICENSE-COMMERCIAL.md', 'THIRD_PARTY_NOTICES.md']) {
    copyFileSync(join(root, file), join(root, 'packages', pkg, file));
  }
}
console.log(`Synchronized legal files for 8 packages; ${report.production.checked} third-party notices.`);

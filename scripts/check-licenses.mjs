import { readdirSync, readFileSync, existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { isLicenseAllowed } from './license-policy.mjs';

const ROOT = resolve(import.meta.dirname, '..');

const inventory = [];

function extractLicense(pkgJson) {
  if (typeof pkgJson.license === 'string') {
    return pkgJson.license;
  }
  if (pkgJson.license && typeof pkgJson.license.type === 'string') {
    return pkgJson.license.type;
  }
  if (Array.isArray(pkgJson.licenses) && pkgJson.licenses.length > 0) {
    return pkgJson.licenses.map((l) => l.type || l).join(' OR ');
  }
  return '';
}

function safeIsDir(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function walkPnpmVirtualStore(pnpmDir, violations, checked) {
  if (!existsSync(pnpmDir)) {
    return;
  }
  for (const storeEntry of readdirSync(pnpmDir)) {
    if (storeEntry === 'node_modules' || storeEntry.startsWith('.')) {
      continue;
    }
    const innerNm = join(pnpmDir, storeEntry, 'node_modules');
    if (safeIsDir(innerNm)) {
      walkNodeModules(innerNm, violations, checked, false);
    }
  }
}

function walkNodeModules(nmDir, violations, checked, descendPnpm = true) {
  if (!existsSync(nmDir)) {
    return;
  }
  if (descendPnpm) {
    walkPnpmVirtualStore(join(nmDir, '.pnpm'), violations, checked);
  }
  for (const entry of readdirSync(nmDir)) {
    if (entry.startsWith('.')) {
      continue;
    }
    const fullPath = join(nmDir, entry);
    if (!safeIsDir(fullPath)) {
      continue;
    }
    if (entry.startsWith('@')) {
      for (const scopedEntry of readdirSync(fullPath)) {
        const scopedPath = join(fullPath, scopedEntry);
        if (safeIsDir(scopedPath)) {
          inspectPackageDir(scopedPath, violations, checked, descendPnpm);
        }
      }
    } else {
      inspectPackageDir(fullPath, violations, checked, descendPnpm);
    }
  }
}

function inspectPackageDir(pkgDir, violations, checked, descendPnpm = true) {
  const pkgFile = join(pkgDir, 'package.json');
  if (existsSync(pkgFile)) {
    const raw = JSON.parse(readFileSync(pkgFile, 'utf8'));
    const id = `${raw.name ?? pkgDir}@${raw.version ?? '0.0.0'}`;
    if (!checked.has(id)) {
      checked.add(id);
      const lic = extractLicense(raw);
      inventory.push({ id, license: lic || 'MISSING', allowed: isLicenseAllowed(lic) });
      if (!isLicenseAllowed(lic)) {
        violations.push({ id, license: lic || 'MISSING', path: pkgFile });
      }
    }
  }
  if (descendPnpm) {
    walkNodeModules(join(pkgDir, 'node_modules'), violations, checked, true);
  }
}

const violations = [];
const checked = new Set();

inspectPackageDir(ROOT, violations, checked);
const pkgsDir = join(ROOT, 'packages');
if (existsSync(pkgsDir)) {
  for (const dir of readdirSync(pkgsDir)) {
    const p = join(pkgsDir, dir);
    if (safeIsDir(p)) {
      inspectPackageDir(p, violations, checked);
    }
  }
}
walkNodeModules(join(ROOT, 'node_modules'), violations, checked, true);

mkdirSync(join(ROOT, 'tasks/audit'), { recursive: true });
writeFileSync(
  join(ROOT, 'tasks/audit/licenses.json'),
  JSON.stringify(
    {
      policy: ['MIT', 'ISC', 'Apache-2.0'],
      scope:
        'All installed production, development and workspace packages; uninstalled optional platform binaries are not license-certified.',
      checked: checked.size,
      passed: violations.length === 0,
      packages: inventory.sort((a, b) => (a.id < b.id ? -1 : 1)),
      violations: violations.map(({ id, license }) => ({ id, license })),
    },
    null,
    2,
  ) + '\n',
);

if (violations.length > 0) {
  console.error('[LICENSE GATE FAILED] Disallowed or missing licenses detected:');
  for (const v of violations) {
    console.error(`  - ${v.id}: "${v.license}" (${v.path})`);
  }
  process.exit(1);
}

console.log(
  `[LICENSE GATE PASSED] Verified ${checked.size} packages across full dependency tree against permissive whitelist.`,
);

import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');

const ALLOWED_TOKENS = new Set([
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  '0BSD',
  'BlueOak-1.0.0',
  'Unlicense',
  'CC0-1.0',
  'CC-BY-4.0',
  'Python-2.0',
]);

const FORBIDDEN_PATTERN = /\b(AGPL|GPL|LGPL|SSPL|CPAL|OSL|EUPL)\b/i;

function isLicenseAllowed(rawLicense) {
  if (!rawLicense || typeof rawLicense !== 'string') {
    return false;
  }
  if (FORBIDDEN_PATTERN.test(rawLicense)) {
    return false;
  }
  const cleaned = rawLicense
    .replace(/[()]/g, ' ')
    .split(/\s+(?:OR|AND|\/)\s+|\s*,\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);

  if (cleaned.length === 0) {
    return false;
  }
  return cleaned.some((token) => ALLOWED_TOKENS.has(token));
}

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

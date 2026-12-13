import {
  readdirSync,
  readFileSync,
  existsSync,
  realpathSync,
  writeFileSync,
  mkdirSync,
} from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { isLicenseAllowed, isWorkspaceLicenseAllowed, workspaceLicense, productionLicenses, developmentLicenses } from './license-policy.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const workspaceFiles = readdirSync(join(root, 'packages'))
  .map((name) => join(root, 'packages', name, 'package.json'))
  .filter(existsSync);

const ownFiles = new Set(workspaceFiles.map((file) => realpathSync(file)));
function locate(from, name) {
  let current = from;
  while (true) {
    const file = join(current, 'node_modules', name, 'package.json');
    if (existsSync(file)) return realpathSync(file);
    const parent = dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

function licenseOf(pkg) {
  if (typeof pkg.license === 'string') return pkg.license;
  if (typeof pkg.license?.type === 'string') return pkg.license.type;
  return pkg.licenses?.map((license) => license.type || license).join(' OR ') || 'MISSING';
}

function enqueueRuntime(queue, file, pkg) {
  for (const name of Object.keys({ ...pkg.dependencies, ...pkg.optionalDependencies })) {
    queue.push({ from: dirname(file), name, optional: name in (pkg.optionalDependencies ?? {}) });
  }
}

function inspect(scope, seeds, roots) {
  const queue = [...seeds],
    visited = new Set(),
    packages = [],
    violations = [],
    absentOptional = [];
  const record = (file) => {
    if (visited.has(file)) return;
    visited.add(file);
    const pkg = read(file),
      license = licenseOf(pkg);
    if (ownFiles.has(file)) {
      enqueueRuntime(queue, file, pkg);
      return;
    }
    const entry = {
      packagePath: relative(root, file).replaceAll('\\', '/'),
      id: `${pkg.name}@${pkg.version}`,
      license,
      allowed: isLicenseAllowed(license, scope),
    };
    packages.push(entry);
    if (!entry.allowed) violations.push(entry);
    enqueueRuntime(queue, file, pkg);
  };
  for (const file of roots) record(realpathSync(file));
  for (let i = 0; i < queue.length; i++) {
    const item = queue[i],
      file = locate(item.from, item.name);
    if (file) record(file);
    else if (item.optional) absentOptional.push(item.name);
    else violations.push({ id: item.name, license: 'UNRESOLVED', allowed: false });
  }
  packages.sort((a, b) => a.id.localeCompare(b.id));
  return {
    checked: packages.length,
    passed: !violations.length,
    packages,
    violations,
    absentOptional: [...new Set(absentOptional)].sort(),
  };
}

const devSeeds = [join(root, 'package.json'), ...workspaceFiles].flatMap((file) =>
  Object.keys(read(file).devDependencies ?? {}).map((name) => ({
    from: dirname(file),
    name,
    optional: false,
  })),
);
const firstParty = [join(root, 'package.json'), ...workspaceFiles].map((file) => {
  const pkg = read(file);
  return { id: pkg.name, license: pkg.license, allowed: isWorkspaceLicenseAllowed(pkg.license) };
});
const optionalPeers = workspaceFiles.flatMap((file) =>
  Object.keys(read(file).peerDependenciesMeta ?? {}).map((name) => ({
    from: dirname(file), name, optional: true,
  })),
);
const production = inspect('production', optionalPeers, workspaceFiles);
const development = inspect('development', devSeeds, []);
const passed = workspaceFiles.length === 8 && firstParty.every((pkg) => pkg.allowed) && production.passed && development.passed;
const report = {
  firstParty,
  policy: { workspace: workspaceLicense, production: productionLicenses, development: developmentLicenses },
  scope:
    'Eight workspace dependencies + optionalDependencies production closure; root/workspace devDependencies runtime closure. Optional platform packages absent on this host are listed explicitly.',
  workspaces: workspaceFiles.length,
  checked: production.checked + development.checked,
  passed,
  production,
  development,
  violations: [...production.violations, ...development.violations],
};
mkdirSync(join(root, 'tasks/audit'), { recursive: true });
writeFileSync(join(root, 'tasks/audit/licenses.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`[LICENSE FIRST-PARTY] ${workspaceFiles.length}/8 workspaces + root; passed=${firstParty.every((pkg) => pkg.allowed)}`);
for (const [scope, result] of Object.entries({ production, development })) {
  console.log(
    `[LICENSE ${scope.toUpperCase()}] ${result.checked} packages; ${result.violations.length} violations; ${result.absentOptional.length} optional packages absent; passed=${result.passed}`,
  );
  for (const violation of result.violations)
    console.error(`  ${violation.id}: ${violation.license}`);
}
console.log(
  `[LICENSE GATE ${passed ? 'PASSED' : 'FAILED'}] ${workspaceFiles.length}/8 workspaces; zero external copyleft required in both scopes.`,
);
if (!passed) process.exitCode = 1;

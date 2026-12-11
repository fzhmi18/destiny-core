import { readFileSync, existsSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const inventory = JSON.parse(readFileSync(join(root, 'tasks/audit/licenses.json'), 'utf8'));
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
const start = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const queue = Object.keys({ ...start.dependencies, ...start.devDependencies }).map((name) => ({
  name,
  from: root,
  path: [start.name],
}));
const visited = new Set(),
  paths = new Map();
for (let i = 0; i < queue.length; i++) {
  const item = queue[i],
    file = locate(item.from, item.name);
  if (!file || visited.has(file)) continue;
  visited.add(file);
  const pkg = JSON.parse(readFileSync(file, 'utf8'));
  const id = `${pkg.name}@${pkg.version}`,
    path = [...item.path, id];
  if (!paths.has(id)) paths.set(id, path);
  for (const name of Object.keys({ ...pkg.dependencies, ...pkg.optionalDependencies }))
    queue.push({ name, from: dirname(file), path });
}
const violations = inventory.violations.map((v) => ({
  ...v,
  shortestRequiredPath: paths.get(v.id) ?? null,
  remediation: paths.has(v.id)
    ? 'replace_or_obtain_upstream_relicense_preserving_required_functionality'
    : 'investigate_workspace_or_store_only_reachability_before_removal',
}));
const result = {
  policyUnchanged: inventory.policy,
  checked: inventory.checked,
  violationCount: violations.length,
  requiredReachable: violations.filter((v) => v.shortestRequiredPath).length,
  scope:
    'Shortest actual installed dependency paths from root direct dependencies; workspace/store inventory remains independently enforced.',
  violations,
};
writeFileSync(
  join(root, 'tasks/phase5c-license-remediation-paths.json'),
  JSON.stringify(result, null, 2) + '\n',
);
console.log(JSON.stringify(result, null, 2));

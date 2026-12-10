import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const CORE_SRC = join(ROOT, 'packages', 'destiny-core', 'src');

const STRING_LITERAL_RE = /(['"`])((?:\\.|(?!\1)[^\\])*)\1/g;
const CJK_RUN_RE = /[\p{Script=Han}]{8,}/u;
const MAX_LITERAL_LENGTH = 160;

function stripComments(code) {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

function walk(dir, files) {
  if (!existsSync(dir)) {
    return;
  }
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full, files);
    } else if (entry.endsWith('.ts')) {
      files.push(full);
    }
  }
}

const files = [];
walk(CORE_SRC, files);

const violations = [];
for (const file of files) {
  const stripped = stripComments(readFileSync(file, 'utf8'));
  let match;
  while ((match = STRING_LITERAL_RE.exec(stripped)) !== null) {
    const literal = match[2] ?? '';
    if (CJK_RUN_RE.test(literal) || literal.length > MAX_LITERAL_LENGTH) {
      violations.push({
        file: relative(ROOT, file),
        snippet: literal.slice(0, 60),
      });
    }
  }
}

if (violations.length > 0) {
  console.error('[ZERO-CORPUS GATE FAILED] Prose/corpus string literals found in destiny-core:');
  for (const v of violations) {
    console.error(`  - ${v.file}: "${v.snippet}..."`);
  }
  process.exit(1);
}

console.log(
  `[ZERO-CORPUS GATE PASSED] Verified ${files.length} files in destiny-core have zero prose corpus literals.`,
);

import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const TARGET_DIR = join(ROOT, 'packages', 'canon-en', 'src');
const CJK_REGEX =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303F\uFF00-\uFFEF]/u;

function walk(dir, files) {
  if (!existsSync(dir)) {
    return;
  }
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full, files);
    } else if (entry.endsWith('.ts') || entry.endsWith('.json')) {
      files.push(full);
    }
  }
}

const files = [];
walk(TARGET_DIR, files);

const violations = [];
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    const match = CJK_REGEX.exec(line);
    if (match) {
      violations.push({
        file: relative(ROOT, file),
        line: idx + 1,
        char: match[0],
      });
    }
  });
}

if (violations.length > 0) {
  console.error('[ZERO-CJK GATE FAILED] CJK characters found in @destiny-core/canon-en:');
  for (const v of violations) {
    console.error(`  - ${v.file}:${v.line} contains "${v.char}"`);
  }
  process.exit(1);
}

console.log(
  `[ZERO-CJK GATE PASSED] Scanned ${files.length} files in @destiny-core/canon-en with 0 CJK characters.`,
);

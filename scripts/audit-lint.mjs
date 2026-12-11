import { ESLint } from 'eslint';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, relative } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const results = await new ESLint({ cwd: root }).lintFiles(['.']);
const warnings = [],
  errors = [],
  escapes = [];
for (const file of results) {
  const path = relative(root, file.filePath).replaceAll('\\', '/');
  for (const m of file.messages)
    (m.severity === 2 ? errors : warnings).push({
      path,
      line: m.line,
      ruleId: m.ruleId,
      message: m.message,
    });
  readFileSync(file.filePath, 'utf8')
    .split(/\r?\n/)
    .forEach((line, index) => {
      if (!/eslint-disable(?:-next-line|-line)?\s+max-lines\b/.test(line)) return;
      escapes.push({
        path,
        line: index + 1,
        directive: line.trim(),
        reasonPresent: /--\s*\S/.test(line),
      });
    });
}
const passed = !errors.length && escapes.every((e) => e.reasonPresent);
mkdirSync(resolve(root, 'tasks/audit'), { recursive: true });
writeFileSync(
  resolve(root, 'tasks/audit/lint.json'),
  JSON.stringify(
    {
      passed,
      errors,
      warnings,
      maxLinesEscapes: escapes,
      generatedExclusions: ['dist', 'node_modules', 'coverage', 'tasks/audit'],
    },
    null,
    2,
  ) + '\n',
);
console.log(
  `ESLint: ${errors.length} errors, ${warnings.length} warnings, ${escapes.length} max-lines escape hatches.`,
);
if (!passed) process.exitCode = 1;

# Phase 6B acceptance

Date: 2026-12-13 (Asia/Shanghai).

## Delivered

- `packages/mcp-server/src/cli.ts`: destiny-cli list-tools, schema, call (--input, --input-file, --stdin), and a persistent JSON Lines session.
- `src/tools/registry.ts`: shared discovery metadata, exact schemas, example inputs and dispatch; MCP and CLI both delegate to the existing ToolHandlers. No business calculations or alternate Tool payload formats in the CLI or Skill wrapper.
- `skills/destiny-core/`: standard frontmatter, six mandatory rules, tool/school reference, workflow SOP and dependency-free Node forwarding script.
- Root README: MCP configuration, build prerequisites, Skill installation and terminal usage.
- No optional workflow shortcut was added. The session command preserves the shared graph cache for agent-driven closed loops and participant operations.

## Verification

17 new tests in `packages/mcp-server/tests/cli.test.ts`:

- 12 successful system fixtures with reproducibly varied input minutes; actual stdio MCP child vs CLI child vs Skill child, comparing the complete serialized response envelope byte for byte (including data and graphHash).
- All 12 Tool names, including same-session synastry and participant election, compared across all three transports.
- Natal -> actual graph clauseKeys -> English canon -> top-K RAG -> StructuredAiClaim verification. One deliberately fabricated node is blocked; supported replacement passes re-verification. All three transports return identical envelopes.
- Discovery/schema fidelity, malformed input, invalid schema, missing file, unknown tool, portable UTF-8 BOM file with spaces from another cwd, and session continuation after errors with nonzero exit status.

Full Vitest: **78 files, 1728 tests passed**, including 17 new tests.

## Final gate exit codes

| Gate | Exit code |
| --- | --- |
| corepack pnpm run typecheck | 0 |
| corepack pnpm run build | 0 |
| ESLint . --max-warnings=0 | 0 |
| node scripts/audit-lint.mjs | 0 |
| node scripts/check-licenses.mjs | 0 |
| node scripts/check-zero-cjk.mjs | 0 |
| node scripts/check-zero-corpus.mjs | 0 |
| node scripts/check-clause-links.mjs | 0 |
| node scripts/audit-isomorphism.mjs | 0 |
| vitest run --maxWorkers=2 | 0 |

ESLint: 0 errors, 0 warnings, 0 max-lines escapes. License: 0 violations in production/development scopes. Clause links: 12/12 engines, 491 checked, 0 dead links, 0 orphan keys, 1619/1619 bilingual keys.

Isomorphism: 78/78 suites captured in each runtime, 562 graph comparisons, 0 mismatches. Both compiled Node and browser-platform VM worker-global test runs passed. This audit does not claim an actual browser/worker-thread execution.

## Scope and operational notes

Validated on the current Windows/PowerShell host, Node 24.17.0 and repository-pinned pnpm 9.15.5. macOS/Linux native runs were not available; the wrapper uses Node APIs, argument arrays and inherited stdio without shell interpolation.

Corepack initially could not download pnpm inside the network-restricted sandbox; the pinned tool was subsequently available for the successful full typecheck/build run. An early test/audit overlapped a clean build and observed missing dist files; final Vitest and isomorphism gates ran on stable artifacts and passed.

One-shot CLI processes do not share MCP session caches. Use inline natal where declared by the existing schema, or keep session --stdin alive for cached hashes. The 64-entry cache and existing RuleProfile/handler capabilities remain those of Phase 6A. The Skill explicitly discloses unsupported profile overrides and verifies claims against the exact graph rather than substituting another chart.

Existing Phase 6A working-tree edits were preserved. No commit was created.

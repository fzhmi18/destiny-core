# v1.3.0 Part 2 acceptance

Branch: `feat/v1.3-extended-divination-cards`. Accepted Part 1 commits `7c68a26` and `0867809` retained. All eight workspace packages and internal core peers target 1.3.0. This is a local controlled release; nothing was published or pushed.

## Native integration paths

| Path | Main entry points |
| --- | --- |
| `destiny-core/kernel` | `createReplayRng`, `createSamplingRecorder`, `resolveCanonicalTimeContext` |
| `destiny-core/systems/cards` | `drawTarot`, `drawLenormand`, `drawJiaziOracle`, `drawRunes` |
| `destiny-core/systems/xiaoliuren` | `evaluateXiaoliuren` |
| `destiny-core/systems/jinkoujue` | `evaluateJinkoujue` |
| `destiny-core/systems/huangji-jingshi` | `evaluateHuangjiJingshi` |
| `destiny-core/systems/wuyun-liuqi` | `evaluateWuyunLiuqi` |
| `destiny-core/systems/bone-weight` | `evaluateBoneWeight`, immutable `BONE_WEIGHT_TABLES` |
| `destiny-core/systems/kongming` | `evaluateKongming` |
| `destiny-core/systems/zhuge` | `evaluateZhuge`, `KangxiStrokeAdapter` contract |
| `destiny-core/systems/temple-lots` | `evaluateTempleLots`, `createTempleLotsEngine`, `loadTempleLotEditionText`, `TempleLotTextAdapter` contract |

Canon: `@destiny-core/canon-zh` / `@destiny-core/canon-en`; optional text loads through `loadExtendedCanonZhEntry` / `loadExtendedCanonEnEntry`. MCP/CLI: `destiny_evaluate_native` covers all 12 new families; `destiny_lookup_canon` resolves structural entries. There are 16 discoverable tools. Full signatures/rules/errors: [API](../../docs/v1.3-api.md).

## Executed verification

All requested gates exited 0: typecheck, build, lint, audit-lint, check-licenses, check-zero-cjk, check-zero-corpus, check-clause-links, audit-cases, audit-isomorphism, vitest run and production audit. Additional `check:v13-compat` passed. Actual commands, logs, durations and archive hashes are in [gates.json](gates.json).

- ESLint: **0 errors, 0 warnings, 0 max-lines escapes**; existing registry profile remains <=800 effective lines / complexity<=4.
- Vitest: **92 files, 1,865 tests passed**.
- Same 92 suites pass against compiled Node ESM and the browser-platform VM bundle: **562 graph comparisons, 0 mismatches**. A separate actual worker-thread test runs an independently browser-bundled core and compares exact native result JSON, including all four Part 2 families.
- Frozen corpus: **194 records, 0 graphHash drift**; two full rebuilds were byte-identical. Existing JSONL SHA-256 remains `965d77176ec6d8f87672c3ac11d6ce15cea9a0df69e3037478b8e931b1897d97`. Only engine-lock and manifest engine provenance were refreshed.
- Bilingual canon: **2,527 keys in each language, 0 dead links, 0 orphan keys**. Exhaustive tests separately check all finite Part 2 lot/weight/figure keys.
- English canon: **0 CJK**. Main core: **0 prose-corpus violations**. No old stroke/name table, location tree or poem collection was copied.
- Legal file sync and production/development license checks passed for all eight packages. Production audit: **0 known vulnerabilities**.
- Fixed an audit harness omission: internal Part 1 `jinkoujueAnalysis` / `positionStrength` helpers are now independently bundled into both audit runtimes. The full audit was rerun successfully; public engine arithmetic did not change for this fix.
- Typecheck/build/pack use pinned pnpm 9.15.5. Node 24 emits a URL-parser deprecation for pnpm 9's audit implementation; the exact read-only `pnpm audit --prod` was additionally run with host pnpm 11.25.0 / Node 24.24.0 and returned a clean zero-warning, zero-vulnerability result. No dependency resolution changed.

## Controlled artifacts and edition boundaries

Eight archives: [SHA256SUMS.json](../../artifacts/v1.3.0/SHA256SUMS.json). Every archive digest, package version, legal file and export target was checked against its actual tar contents; see [artifact-check.json](artifact-check.json).

The user explicitly accepted both edition boundaries: Zhuge 384 and SSGW 92 supply complete original structural frameworks with `external_edition_adapter_required`; the selected 1946 bone-weight witness omits verse 21, which retains `witness_omission` and original guidance. No missing ancient poem was invented. Independent sources, scan fingerprints, version differences and transcription uncertainties are documented in [source collation](../../docs/v1.3-sources.md) and [source manifest](sources/manifest.json).

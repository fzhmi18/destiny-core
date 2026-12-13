## 1.3.0 — 2026-12-13

- Add native bone-weight, Kongming 32-figure, Zhuge 384-lot and extensible temple-lot engines, with CanonicalTimeContext and actual seeded/replay consumption records. SSGW supports the requested inclusive 1–92 range.
- Retain Part 1 native Xiao Liu Ren, Jin Kou Jue, Huangji Jingshi, Wuyun Liuqi and Tarot/Lenormand/Jiazi/rune APIs and their published contracts.
- Add traced Kangxi dictionary injection and external temple-text edition adapters. Register all bilingual clause links with original structured reading frameworks; SSGW/Zhuge texts explicitly require an external edition adapter.
- Independently transcribe 1946 bone-weight tables and verses 22–71, with lazy Chinese text and original English thematic readings; record the witness's verse-21 omission and numerical variants. Collate Kongming coin/name/grade facts against a 1919 scan. See docs/v1.3-sources.md.
- Add destiny_evaluate_native to MCP/CLI for all 12 new native families; preserve native observability limitations. Publish full contracts in docs/v1.3-api.md.
- Synchronize all eight packages and internal core peer requirements to 1.3.0. Refresh engine pin and manifest provenance while checking the frozen 194 case hashes. Produce controlled archives and SHA-256 manifest locally; no publication is implied.

## 1.2.0

- Add native lunar birth mansion and reciprocal 27-mansion relationship APIs, bilingual canon clauses, and MCP tools.
- Add personal Bazhai directions without a dwelling input, sharing existing life-gua and wandering-star rules.
- Preserve all 194 v1.1.0 case graph hashes. Native trigonometry remains unchanged to preserve historical precision and hashes.
- Synchronize eight workspace versions and controlled package artifacts.

# Changelog

## [1.1.0] - 2026-12-13

### Security

- Upgrade MCP SDK to 1.32.2 and Zod to 4.6.7 to remediate GHSA-w48q-cv73-mx4w, GHSA-6prh-2h8m-c8cw and GHSA-mrhx-c7xc-m3w5; production audit reports no known vulnerabilities.

### Added

- `@destiny-core/mcp-server`: stdio MCP server exposing 12 tools and 2 resources, with a bounded LRU graph cache.
- Unified `destiny-cli` for tool discovery, schemas, individual calls and persistent sessions, sharing deterministic MCP responses and graph hashes.
- `skills/destiny-core/SKILL.md` and cross-platform forwarding script for natal calculation, canon lookup, case retrieval and AI claim verification/correction.

### Changed

- Adopt AGPL-3.0-only / commercial dual licensing for first-party packages; retain permissive-only external dependency gates and prior MIT release rights. Add CLA, commercial terms, third-party notices and official showcase links https://lchj.cc/ and https://dkline.lchj.cc/.

- Allow BSD-2-Clause and BSD-3-Clause production dependencies for the official MCP SDK; continue rejecting copyleft licenses.

- Align all eight workspace packages and internal peer requirements to 1.1.0; retain workspace dependency links for packing.

## [1.0.0] - 2026-12-13

First stable release of the deterministic, isomorphic destiny-core library and
six companion packages. All seven packages use version 1.0.0 and the MIT license.

### Security

- Upgrade Zod to 4.6.6 to fix GHSA-mrhx-c7xc-m3w5 while preserving nested
  schema defaults and string-keyed overlay payload validation.

### Added

- Twelve systems: Bazi, Ziwei, Western astrology, Liuyao, Qimen, Meihua, cards,
  almanac, Fengshui, and the independent Liuren, Qizheng and Taiyi plugins.
- Six-layer workflow: canonical time, deterministic rules, evidence graph,
  cross-system synthesis, application projections and fail-closed claim verification.
- Structured observability limitations, stable validation error codes, declarative
  RuleOverlay projections and lazy bilingual canon lookup.
- Short package paths: `destiny-core/bazi`, `destiny-core/liuyao`,
  `destiny-core/qimen` and `destiny-core/kline`; existing public paths remain available.

### Quality and compatibility

- Strict TypeScript, including unchecked-index and exact-optional-property checks;
  layered ESLint gates with zero errors, warnings or line-limit escape hatches.
- Freeze audit: 1,706 tests; 98.14% line and 91.22% branch coverage;
  eight mutation categories / ten subitems killed with byte-exact restoration.
- Four host timezone snapshots identical; 556 graph comparisons match between
  Node ESM and the simulated Worker audit environment.
- Twelve-engine clause-link audit: zero dead links and symmetric bilingual keys.
  English canon contains zero CJK; core contains no large prose corpus.
- Optional Ziwei, astrology and Fengshui peers load only when available; missing
  peers produce structured feature errors. Required production licenses are
  limited to MIT, ISC and Apache-2.0.

This is a local release freeze. Package publication and remote Git operations are
separate actions. See `docs/V1_FREEZE_HARDENING.md` for the scoped audit evidence.

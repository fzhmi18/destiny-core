# Contributing

Before merging any external PR, maintainers must obtain and record explicit acceptance of [CLA.md](CLA.md), including authority for employer-owned work. Do not merge pending, refused or ambiguous acceptance. The CLA grants rights needed for both AGPL-3.0-only and commercial redistribution; contributors keep copyright. Existing contributions require a separate rights audit before commercial relicensing.

Do not change frozen release tags or silently alter numerical algorithms. Include validation and provenance for changes. External production dependencies must use MIT, ISC, Apache-2.0, BSD-2-Clause or BSD-3-Clause; external development dependencies must pass the separate permissive policy. GPL, AGPL, LGPL, SSPL and other rejected copyleft dependencies remain prohibited. This external dependency rule is separate from our first-party dual license.

Run the documented build, typecheck, lint, license, zero-CJK, zero-corpus, clause, case, isomorphism, test and production-audit gates. After legal changes run `node scripts/sync-license-files.mjs` and commit the synchronized package files. Do not put product or legal prose into numerical engine source or canon-en.

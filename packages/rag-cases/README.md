# @destiny-core/rag-cases

Phase 5A adds [117 independent Zhinan printed plates](data/liuren-classics.json), their [indexed JSONL](data/liuren-cases.jsonl), a [hash manifest](data/liuren-manifest.json), and [four pending collation records](data/liuren-collation-pending.json). `indexLiurenClassicalCase` accepts a structural chart result and rejects input or printed-fact drift before producing a `RagFeatureSignature`; it has no runtime dependency on the optional Liuren plugin. Run `node scripts/build-liuren-cases.mjs` after building the plugin and this package. Historical casting instants and verified outcomes are not inferred. See the plugin's [source ledger](../plugin-liuren/SOURCES.md).

Deterministic public-domain case features, separate from the zero-corpus numeric engine.
The standard contract is `CanonCaseRecord` (see [API](../../docs/API.md)).
`buildCanonCase(seed)` returns both the graph and the export row; `exportCasesJsonl(rows)`
sorts IDs and rejects duplicates. Legacy `RagCanonicalCase` and token matching remain available.

The first frozen corpus contains 194 records from four works: 4 Di Tian Sui Chan Wei,
186 Zeng Shan Bu Yi, 1 Christian Astrology and 3 Shen Shi Xuan Kong Xue.
185 Liuyao rows have `transcriptionStatus: printed_plate_only`: outcomes are not labeled.
Only `transcribed` rows are eligible for outcome-based retrieval, and their historical
reports still have no independent validation. These are examples, not complete editions.

## Rebuild and extend

```sh
pnpm run build
node scripts/build-rag-cases.mjs
# Explicitly review an engine update, then refresh the pin:
node scripts/pin-rag-engine.mjs
node scripts/build-rag-cases.mjs path/to/reviewed-seeds.json path/to/output
```

`data/engine-lock.json` pins version, normalized core source and build-config hashes,
dependency lockfile hash and compiled-JS hash. Builds stamp matching provenance;
stale compilation or a pin mismatch fails. Repinning is a separate maintainer action.
The manifest binds input bytes and JSONL SHA-256. Builds have no wall-clock timestamp,
random seed or network input. `scripts/seed-rag-cases.mjs` reconstructs the initial source
facts from the frozen Phase 3 transcription and the explicit curated examples in that script.

For expansion, assign stable source-locator case IDs, document the original edition,
source URL, calendar/clock conversion, assumptions and an independently written summary.
Keep modern editor notes and translations out of public-domain source claims. Review
source rights and transcribed facts before changing `printed_plate_only` to `transcribed`.

Printed Bazi pillars calculate stems, hidden stems, Ten Gods and branch relations only.
No missing birth date, month-commander interval, strength verdict or luck start is invented.
Printed Liuyao month/day/lines are evaluated directly; no response windows are exported.
Their graph uses an explicit non-historical storage anchor and an observability limitation.
Period-only Fengshui inputs use the middle of a representative period; the original
construction date, exact compass bearing and field landform remain unknown.
Lilly's Julian date is converted by +10 days; London's coordinates and LMT are explicit
approximations. Modern Placidus calculations do not reproduce Lilly's Regiomontanus houses.

## PostgreSQL / pgvector

`data/cases.jsonl` is UTF-8, one row per line, no BOM. Stage as JSONB and run
the schema/upsert in [import.sql](data/import.sql) inside one transaction. Validate
`manifest.json`, version and both graph/signature hashes before promoting a batch.
Set `app.case_engine_source_hash` to the manifest's `engine.coreSourceSha256`.
Use a separate schema or table for a new engine generation rather than mixing feature spaces.

For psql, execute the schema and temporary staging-table statements first, then:

```sql
\copy canon_case_stage(payload) FROM 'packages/rag-cases/data/cases.jsonl' WITH (FORMAT csv, DELIMITER E'\x01', QUOTE E'\x02');
```

The unusual delimiters preserve JSON quotes and backslashes; JSON strings escape C0
characters, so neither delimiter occurs literally. Then execute the upsert statements.
An application importer can instead use `INSERT INTO canon_case_stage VALUES ($1::jsonb)`.
`import.sql` is a template split at its comments, not an unattended importer.

Use `tokens && $1::text[]` plus `system` and engine-generation filters for candidates;
rank by Jaccard overlap and `theme_vector <-> $2::vector`. The fixed eight-dimensional
vector follows `ALL_THEME_DOMAINS` order in the SQL and uses L2 distance, including zero
vectors. This is a deterministic theme vector, not a text embedding. Add model/version/
dimension metadata and a separate vector column if semantic embeddings are generated.
Retain `graphHash`, `signatureHash`, source locator and all limitations in retrieved evidence.
Deduplicate source cases when constructing model context; never count repeated retrieval as corroboration.

Original classical works are public domain; code and newly authored summaries use AGPL-3.0-only OR LicenseRef-DestinyCore-Commercial.
The digital editions are locating aids, not claims that modern site material is public domain.
See each row's provenance and the [acceptance report](../../tasks/phase4-acceptance.md).

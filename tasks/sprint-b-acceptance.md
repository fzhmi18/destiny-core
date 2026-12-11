# Sprint B implementation and acceptance record

Date: 2026-12-11, Asia/Shanghai.

## Verdict

**Software gates pass. The original request's strongest complete-classical-collation
claim is not established.** Do not equate zero source markers with completion of
every historical edition or interpretation condition. The exact implemented
baselines, user-approved conventions and remaining scope are documented in
[the source ledger](../docs/SPRINT_B_SOURCES.md).

## Delivered executable changes

- Qimen: Zhirun half-year calendar, five-day yuan, fifteen-day repeat of Mangzhong/
  Daxue, explicit advance/receiving alignment, event-time solar correction and L0
  rollover. User-approved flying convention conserves nine stars/instruments,
  eight gates and eight spirits. Effective 81-cell Shigan name/polarity/meaning
  registry plus 19 Jia aliases resolve all six xun before lookup. Both canon
  packages resolve all 100 keys.
- Xuankong: 81 ordered mountain/water records, current/next/future/retired states,
  dynamic polarity and symbolic meanings. All 729 pair/period combinations are
  exercised. Non-applicable chart previews remain unresolved; landform remains
  explicitly unobserved. Both canon packages resolve all 81 keys.
- Qizheng: complete 28-boundary named Qing minute transcript with linear precession
  and an explicit ancient-width comparison profile; published 1743 Ziqi anchor,
  sexagesimal units and rate-derived cycle; registered six-state dignity audit,
  mansion-based seven-luminary ascent, distinct remnant palace variants; default
  12-period Dongwei degree folding and three project comparison paths with slices.
  Custom tables, epochs, rates, starts and start policies remain effective.
- Liuren: all 100 Bifa entries executable, with strict optional castingContext for
  the seven contextual clauses. Missing, positive and negative cases are distinct;
  actual plugin graph execution publishes the triggering context evidence.
- Taiyi: configurable public daily anchor with date/JDN/sexagenary validation,
  separate historical-calendar limitations, structured host/guest/fixed-count and
  obstruction evidence, and facsimile-transcribed year-stem Huayao rows. A modern
  operational stalemate is not misrepresented as a classical draw.
- Bilingual canon adds policy/dignity entries and attaches matrix provenance to
  graph outputs. Generated API declarations are refreshed.

## Verification

| Gate | Observed result | Evidence |
| --- | --- | --- |
| Typecheck | 7/7 workspaces pass | `sprint-b-typecheck-*.log` |
| Build, including declarations | 7/7 workspaces pass | `sprint-b-build-*.log` |
| Full test suite | **65 files, 1369 tests pass** | [test log](sprint-b-test.log) |
| ESLint | **0 errors, 0 warnings** | `tasks/audit/eslint.json` |
| Registry/evaluator lint audit | No threshold changes or escape hatches | [audit](sprint-b-lint-audit.log) |
| Zero CJK | 17 canon-en source files, zero CJK | [log](sprint-b-zero-cjk.log) |
| Zero corpus | 132 core source files pass | [log](sprint-b-zero-corpus.log) |
| Retired source markers | All three categories: **0 matches** | [scan](sprint-b-markers.log) |
| License policy | Both scopes pass; zero violations | [log](sprint-b-licenses.log) |
| Formatting | All checked source directories pass | [log](sprint-b-format-check.log) |

Corepack's pinned pnpm download was unavailable in this host. The complete
workspace checks used the already installed **same underlying tools** directly:
`node node_modules/typescript/bin/tsc --noEmit` per workspace and
`node ../../node_modules/tsup/dist/cli-default.js` per workspace, core first.
Tests ran `node node_modules/vitest/vitest.mjs run`; ESLint and repository zero-
CJK/corpus/license scripts ran directly. Dependencies and lint limits were not
changed to make these gates pass.

The current-source marker scan uses normal repository traversal, excluding Git
history and ignored build/dependency caches. The previously stale ESLint JSON
snapshot was regenerated from the current source rather than edited by replacement.

## Source and behavior limitations still relevant to strict acceptance

1. Xuankong's 81 meanings are compositions of star/period principles, not a
   row-by-row independently collated Shen commentary matrix. Landform can change
   the interpretation. This must remain qualified.
2. Qing mansion boundaries are a complete **minute-resolution transcript** of
   the 1744 table in Huangchao Tongzhi, with known cross-witness variants. They
   are not an original Yixiang second-resolution facsimile collation. Its nominal
   epoch and linear precession conversion are explicit computational policies.
3. Dignity rules cover the selected palace verses and seven-luminary mansion
   ascent. Unasserted star/state cells expose `coverage`; complete degree-by-degree
   temple subtables across editions are not established.
4. The user approved project Dongwei/Zhuluo conventions and the complete flying
   convention. They remain distinguishable from the cited historical variants.
5. Taiyi's ancient continuous daily chronology, complete seasonal rescue/winner
   adjudication and sparse Pianlu/temple-attendant collation remain limitations.
   Generic obstruction returns unresolved classical adjudication, not an invented
   winning or draw result.

These are substantive historical-scope limits, not claims that software tests
failed. This record therefore does **not** assert unconditional completion of
the initial strict master-grade classical specification.

## Independent review and fixture preservation

Two adversarial review cycles were performed. Five actionable issues were fixed
and regression-tested: staged precession rounding, discarded custom tables,
ignored start policy, obstruction/draw conflation and palace/mansion ascent
conflation. Second review found no additional substantive issues and verified
zero default Qizheng replay invariant violations. The user skipped cross-model
review.

All **194** canonical RAG source records retain their original source facts and
feature values. Only the three Shenshi computed graph hashes changed. Their
engine fingerprint and manifest were regenerated after the core build; an
independent old/new comparison asserted that every changed record field was
`graphHash`. Original seed facts were not changed.

The initial Sprint A working changes were later observed as baseline commit
`9c2dbaf`. The subsequent user-requested Sprint B Git archive includes implementation,
verification records and the unresolved scope above; it does not declare complete
classical acceptance or authorize a branch merge or remote push.

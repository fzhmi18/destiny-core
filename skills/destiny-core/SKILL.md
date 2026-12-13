---
name: destiny-core
description: Calculate traditional natal, divination, environment, relationship and election evidence with destiny-core; retrieve canon and cases, then verify claims before interpretation.
---

# Destiny Core

Use [tools-reference.md](references/tools-reference.md) for discovery and [workflow-sop.md](references/workflow-sop.md) for the requested workflow. Run from the repository root; Node >=20.11 and a built checkout are required. This skill requires no MCP configuration. If installed separately, set DESTINY_CORE_CLI to the absolute built cli.js path.

## Six mandatory rules

1. Prefer the mounted destiny-core MCP tools. Otherwise use `node skills/destiny-core/scripts/run-destiny.mjs` (or `destiny-cli`). Both use the identical registry, schemas, handlers and response envelopes. Inspect `list-tools --json` and `schema TOOL` before constructing unfamiliar inputs.
2. Never calculate pillars, true solar time, solar terms, Ziwei placements, planetary longitudes, Liuyao casts or Qimen configurations mentally. All factual assertions must come from the returned DestinyGraph. Missing evidence means unknown.
3. Confirm disputed school choices with the user and show the returned RuleProfile/profileId in the interpretation: early/late Zi hour, Ziwei schools, astrology houses, Qimen chaibu/zhirun, Liuren shehai, Qizheng mansion degrees and Taiyi accumulated years. Inspect the precise schema; never invent unsupported flags. If an entrypoint cannot accept a school override, disclose its actual defaults and do not promise the requested school.
4. Calculate first. Read clauseKeys and RagFeatureSignature (`ragSignature`) from the graph, then call destiny_lookup_canon with zh/en matching the user language and destiny_search_rag_cases for relevant top-K examples. Empty results are evidence gaps, never permission to fabricate citations. Cases are analogies, not predictions.
5. Before any formal interpretation, encode every core factual assertion as StructuredAiClaim[] or Fact DSL and call destiny_verify_ai_claims on the exact graph. Inspect verification results: envelope ok only means execution succeeded. Remove or correct blocked claims from graph evidence and reverify until supported. Unverifiable prose must not be represented as verified fact.
6. Relay observabilityLimitations and evidence boundaries faithfully: health/medical disclaimers, clinician-led cesarean decisions, on-site Fengshui landform limits, Taiyi natal-method limits, Spring Festival/Lichun boundaryWarning and L3 CONFLICTS_WITH conflicts. Inspect graph nodes, edges, synthesis and warnings as well as the envelope. Never hide or reconcile conflicts without evidence.

## Execution

Use --input-file for portable JSON transport; --stdin and --input are also supported. Stdout contains JSON envelopes for calls; failures have ok:false and nonzero exit status. Retain the full envelope with graphHash and ruleProfile, not only prose.

A one-shot CLI process has no previous graph cache. Use the existing natal field for stateless follow-ups. For non-natal verification, synastry or participant elections, keep `session --stdin` alive: write one JSON line `{"tool":"TOOL","input":{...}}`, read one envelope, then send the next request using the returned graphHash. EOF closes the session. Cache capacity is 64; on a miss recalculate in that session. Never substitute natal evidence for a divination graph.

Deliver the supported interpretation with profile, evidence references, verification outcomes, uncertainty and all applicable boundaries. No guaranteed outcomes.

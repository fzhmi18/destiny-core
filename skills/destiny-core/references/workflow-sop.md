# Workflow SOP

1. Collect local Gregorian datetime, IANA timezone, latitude/longitude, requested system and relevant gender/question/casting inputs. Ask for missing facts. For school disputes, confirm the choice and inspect the supported schema.
2. Execute the relevant calculation. Check ok and retain the entire graph, hash, profile, limitations, warnings and synthesis. For multiple natal systems the graph is data.graph; otherwise data is the graph.
3. Gather actual clauseKeys from nodes and edges, batch up to 64 into destiny_lookup_canon (zh/en). No keys means report the gap. Query destiny_search_rag_cases with topK 1..20 and the same graph reference. The handler derives RagFeatureSignature tokens; do not invent a signature argument.
4. Draft claims anchored to node IDs/fields. Submit claims or Fact DSL to destiny_verify_ai_claims; review individual statuses, correct blocked facts and repeat. A deliberately absent node/field must be blocked. Keep analogies and uncertain interpretation separate from graph facts.
5. Present only supported facts with evidence, profile and mandatory limitations. Preserve boundaryWarning and CONFLICTS_WITH edges and synthesis conflicts.

| Request | Fixed route |
| --- | --- |
| Natal | destiny_calculate_natal -> canon -> cases -> verify |
| Divination | destiny_calculate_divination with explicit castingInput or reproducible seed -> canon -> cases -> verify on that hash in the same session |
| Relationship | calculate both participants in one session -> destiny_project_synastry using both hashes -> evidence -> verify each participant fact on its own graph; do not claim the verifier covers every projector inference |
| Election | calculate participants in one session -> destiny_elect_auspicious with candidate times and participantGraphHashes -> evidence -> verify graph facts; cesarean requires clinicianApproved medicalWindow |
| Master reading | calculate -> destiny_master_workbench -> optional bounded Kline -> canon -> cases -> verify |
| Environment | destiny_calculate_environment -> evidence -> verify in the same session; disclose on-site limitations |

Kline defaults to summaryOnly:true. Monthly detail requires focusYears (maximum 10). Never infer rectified birth time from a proposed 12-hour comparison. An unsupported projector assertion must remain unverified and must not become a factual conclusion.

## Failure checklist

- Invalid calendar dates, schemas, missing cache entries or absent canon: correct inputs or report the gap; never fill facts mentally.
- Do not reuse a hash across connections/processes; replay the calculation or pass natal where supported.
- Do not treat verification ok:true as a passing claim report.
- Do not quote unreturned corpus text or suppress health, clinician, field-observation, Taiyi, calendar or conflict boundaries.

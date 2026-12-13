# AI claim verification

Production LLM integrations should emit `StructuredAiClaim[]` with explicit graph predicates, or the Fact DSL (`node[ID].path = JSON scalar`). These interfaces avoid ambiguity and retain confidence checks. Treat the response as accepted only when every claim report has `verified: true`.

The optional Chinese text adapter supports a finite grammar, not general language understanding. Chinese commas and semicolons separate parallel assertions; punctuation inside bracketed node IDs and JSON strings is preserved. Conditional and speculative sentences remain intact and return `verifier:unsupported_statement`.

Supported boolean statements include `本盘原局不构成子午冲`, `本盘并非从格`, and `水星未逆行`, alongside their explicit affirmative forms. Clash statements inspect ACTIVE natal branch-clash edges, and require the complete four-pillar evidence before accepting absence. Follow-pattern statements inspect the B5 `category` (specifically `follow`, distinct from dominant or transformation patterns). Retrograde statements require an actual planetary boolean. False supported assertions return `verifier:graph_mismatch`; unknown wording remains unsupported. An absent system or unknown birth hour cannot establish a negative natal clash claim.

The structured `not` predicate requires nonempty `evidenceNodeIds`; each named node must exist, and compared fields must contain scalar values of the expected type. Callers must provide the complete evidence relevant to their assertion, rather than interpreting missing graph data as proof.

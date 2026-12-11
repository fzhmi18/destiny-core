-- PostgreSQL + pgvector. Run in a transaction after validating manifest hashes.
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS canon_case (
  case_id text PRIMARY KEY,
  system text NOT NULL,
  engine_source_hash text NOT NULL,
  graph_hash text NOT NULL,
  signature_hash text NOT NULL,
  tokens text[] NOT NULL,
  theme_vector vector(8) NOT NULL,
  payload jsonb NOT NULL
);
CREATE INDEX IF NOT EXISTS canon_case_tokens ON canon_case USING gin(tokens);
CREATE INDEX IF NOT EXISTS canon_case_theme ON canon_case USING hnsw(theme_vector vector_l2_ops);
CREATE INDEX IF NOT EXISTS canon_case_system ON canon_case(system);
-- Load JSONL into this staging table using parameterized INSERT ($1::jsonb),
-- or the psql \copy command documented in README.md. Never use COPY text's escape processing.
CREATE TEMP TABLE canon_case_stage (payload jsonb NOT NULL);
-- Set app.case_engine_source_hash to the manifest's engine.coreSourceSha256 BEFORE the insert.
-- SET app.case_engine_source_hash = '<verified manifest hash>';
-- Execute the following statement after staging the file, within the same transaction.
INSERT INTO canon_case
SELECT p->>'caseId', p->>'system', current_setting('app.case_engine_source_hash'),
  p->>'graphHash', p->'featureSignature'->>'signatureHash',
  ARRAY(SELECT jsonb_array_elements_text(p->'featureSignature'->'discreteTokens')),
  ARRAY(SELECT (p->'featureSignature'->'themeVector'->>key)::double precision
    FROM unnest(ARRAY['vitality_self','career_authority','wealth_resource','relationship_union',
      'intellect_creativity','social_alliance','mobility_change','risk_challenge']) WITH ORDINALITY AS t(key, ord)
    ORDER BY ord)::vector(8), p
FROM (SELECT payload AS p FROM canon_case_stage) AS rows
ON CONFLICT (case_id) DO UPDATE SET
  system = EXCLUDED.system, engine_source_hash = EXCLUDED.engine_source_hash,
  graph_hash = EXCLUDED.graph_hash, signature_hash = EXCLUDED.signature_hash,
  tokens = EXCLUDED.tokens, theme_vector = EXCLUDED.theme_vector, payload = EXCLUDED.payload;

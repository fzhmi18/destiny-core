import { DestinyValidationError } from '../types/errors.js';
import { z } from 'zod';
import { canonicalStringify, hashCanonical } from '../kernel/index.js';
import type { RuleOverlay } from '../types/index.js';

const text = z.string().min(1).max(512);
const scalar = z.union([z.string().max(16384), z.number().finite(), z.boolean()]);
const clause = z.string().regex(/^[^:\s]+:.+$/);
const theme = z.enum([
  'vitality_self',
  'career_authority',
  'wealth_resource',
  'relationship_union',
  'intellect_creativity',
  'social_alliance',
  'mobility_change',
  'risk_challenge',
]);
const state = z.enum(['ACTIVE', 'TRANSFORMED', 'BLOCKED', 'CONDITIONAL']);
const system = z.union([
  z.enum([
    'bazi',
    'ziwei',
    'astrology',
    'liuyao',
    'qimen',
    'meihua',
    'cards',
    'almanac',
    'fengshui',
    'liuren',
    'qizheng',
    'taiyi',
  ]),
  z.string().regex(/^custom:.+$/),
]);
const condition: z.ZodType<unknown> = z.lazy(() =>
  z.discriminatedUnion('op', [
    z
      .object({ op: z.literal('node_exists'), nodeKind: text, nodeIdPrefix: text.optional() })
      .strict(),
    z
      .object({ op: z.literal('node_payload_eq'), nodeId: text, field: text, value: scalar })
      .strict(),
    z
      .object({
        op: z.literal('edge_matches'),
        relationType: text,
        state: state.optional(),
        sourceNodeId: text.optional(),
        targetNodeId: text.optional(),
      })
      .strict(),
    z.object({ op: z.literal('and'), items: z.array(condition).min(1).max(100) }).strict(),
    z.object({ op: z.literal('or'), items: z.array(condition).min(1).max(100) }).strict(),
    z.object({ op: z.literal('not'), item: condition }).strict(),
  ]),
);
const action = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('scale_theme_weight'),
      theme,
      factor: z.number().finite().min(0).max(100),
      reasonClauseKey: clause,
    })
    .strict(),
  z
    .object({
      kind: z.literal('emit_derived_node'),
      nodeId: text,
      nodeKind: text,
      confidence: z.enum(['derived', 'heuristic']),
      clauseKey: clause,
      themeTags: z.array(theme).optional(),
      payload: z.record(z.string(), scalar),
    })
    .strict(),
  z
    .object({
      kind: z.literal('override_edge_state'),
      edgeId: text,
      nextState: state,
      reasonClauseKey: clause,
    })
    .strict(),
  z
    .object({
      kind: z.literal('adjust_theme_weight'),
      theme,
      delta: z.number().finite(),
      reasonClauseKey: clause,
    })
    .strict(),
]);
const schema = z
  .object({
    schemaVersion: z.literal('1.0').optional(),
    overlayId: text,
    lineageName: text,
    version: z.string().regex(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/),
    targetGraphHash: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
    clauseDefinitions: z.record(clause, z.string().min(1).max(16384)).optional(),
    rules: z
      .array(
        z
          .object({
            customRuleId: text,
            targetSystem: system,
            priority: z.number().int().finite(),
            when: condition,
            then: z.array(action).min(1).max(100),
          })
          .strict(),
      )
      .max(1000),
  })
  .strict();

function isJsonContainer(value: object): boolean {
  const proto: unknown = Object.getPrototypeOf(value);
  return Array.isArray(value) || proto === null || Object.getPrototypeOf(proto) === null;
}

/** Bound resources before recursive schema parsing; rejects cycles and non-JSON objects. */
function checkJsonBudget(value: unknown): void {
  const queue = [{ value, depth: 0 }];
  let count = 0;
  let textSize = 0;
  while (queue.length) {
    const current = queue.pop();
    if (!current) break;
    if (++count > 50000 || current.depth > 40)
      throw new DestinyValidationError('ERR_INVALID_OVERLAY', 'Overlay JSON budget exceeded.');
    if (typeof current.value === 'string') textSize += current.value.length;
    if (textSize > 2_000_000)
      throw new DestinyValidationError('ERR_INVALID_OVERLAY', 'Overlay text budget exceeded.');
    if (current.value && typeof current.value === 'object') {
      if (!isJsonContainer(current.value))
        throw new TypeError('Overlay requires plain JSON objects.');
      for (const child of Object.values(current.value))
        queue.push({ value: child, depth: current.depth + 1 });
    }
  }
}

/** Parse untrusted object or versioned wire JSON; no executable rules are accepted. */
export function parseRuleOverlay(input: unknown): RuleOverlay {
  if (typeof input === 'string' && input.length > 2_000_000)
    throw new DestinyValidationError('ERR_INVALID_OVERLAY', 'Overlay too large.');
  let value: unknown = typeof input === 'string' ? JSON.parse(input) : input;
  checkJsonBudget(value);
  // Pre-v1 callers used "1" or "1.0"; normalize only the legacy envelope.
  if (
    value &&
    typeof value === 'object' &&
    'version' in value &&
    !('schemaVersion' in value) &&
    typeof value.version === 'string' &&
    /^\d+(?:\.\d+)?$/.test(value.version)
  )
    value = {
      ...value,
      version: value.version.split('.').concat(['0', '0']).slice(0, 3).join('.'),
    };
  const parsed = schema.parse(value);
  const ids = parsed.rules.map((r) => r.customRuleId);
  if (new Set(ids).size !== ids.length) throw new TypeError('Duplicate overlay rule ID.');
  return parsed as RuleOverlay;
}

export function serializeRuleOverlay(overlay: RuleOverlay): string {
  return canonicalStringify({ ...parseRuleOverlay(overlay), schemaVersion: '1.0' });
}

export function hashRuleOverlay(overlay: RuleOverlay): string {
  return hashCanonical(JSON.parse(serializeRuleOverlay(overlay)));
}

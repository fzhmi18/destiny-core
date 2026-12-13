import { z } from 'zod';
import { schemas } from './schemas.js';
import type { ToolName } from './schemas.js';
import type { ToolHandlers } from '../core/handlers.js';
import type { Envelope } from '../core/contracts.js';
import { DEFAULT_ORTHODOX_PROFILE } from 'destiny-core';
const time = {
  localIso: '1990-06-15T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
};
const natal = { time, gender: 'male', systems: ['bazi'] };
export const examples: Record<ToolName, Record<string, unknown>> = {
  destiny_evaluate_native: {
    time,
    system: 'temple_lots',
    input: { templeId: 'ssgw', seed: 'example' },
  },
  destiny_resolve_mansion27: { time },
  destiny_evaluate_mansion27_relation: { left: 0, right: 1 },
  destiny_bazhai_personal_directions: { birthYear: 1990, gender: 'male' },
  destiny_calculate_natal: natal,
  destiny_calculate_divination: {
    time,
    system: 'tarot',
    questionDomain: 'career_official',
    seed: 'example',
    castingInput: { spread: 'timeline' },
  },
  destiny_calculate_environment: { time, system: 'almanac', input: {} },
  destiny_project_kline: { natal },
  destiny_project_synastry: {
    natal,
    otherGraphHash: '<cached participant hash>',
    scenario: 'romance',
  },
  destiny_advise_naming: { natal, kind: 'brand', brandName: 'Example' },
  destiny_elect_auspicious: { activity: 'travel', candidates: [time], participantGraphHashes: [] },
  destiny_compare_rule_profiles: {
    time,
    leftProfile: DEFAULT_ORTHODOX_PROFILE,
    rightProfile: DEFAULT_ORTHODOX_PROFILE,
  },
  destiny_master_workbench: { natal },
  destiny_lookup_canon: { clauseKeys: ['kernel:boundary.shichen_crossing'], locale: 'en' },
  destiny_search_rag_cases: { natal, topK: 5 },
  destiny_verify_ai_claims: { natal, text: 'node[bazi:b1:natal_chart].missing = true' },
};
const descriptions: Record<ToolName, string> = {
  destiny_evaluate_native:
    'Evaluate v1.3 native divination APIs with replay records; Zhuge requires an explicit traced dictionary.',
  destiny_resolve_mansion27: 'Resolve lunar birth mansion with source evidence.',
  destiny_evaluate_mansion27_relation: 'Evaluate reciprocal mansion roles on the 27-position ring.',
  destiny_bazhai_personal_directions:
    'Evaluate personal eight directions from a Lichun birth year.',
  destiny_calculate_natal: 'Calculate natal evidence graphs.',
  destiny_calculate_divination: 'Calculate a seeded or explicitly cast divination graph.',
  destiny_calculate_environment: 'Calculate environment and calendar evidence.',
  destiny_project_kline: 'Project annual cycles with optional monthly detail.',
  destiny_project_synastry: 'Compare two cached participant graphs.',
  destiny_advise_naming: 'Evaluate a personal or brand name.',
  destiny_elect_auspicious: 'Rank candidate times for an activity.',
  destiny_compare_rule_profiles: 'Compare explicit rule profiles.',
  destiny_master_workbench: 'Project a master workbench from evidence.',
  destiny_lookup_canon: 'Retrieve public-domain clauses in the requested language.',
  destiny_search_rag_cases: 'Retrieve top-K cases by graph signature.',
  destiny_verify_ai_claims: 'Verify structured claims or Fact DSL against a graph.',
};
export function listTools() {
  return (Object.keys(schemas) as ToolName[]).map((name) => ({
    name,
    description: descriptions[name],
    inputSchema: z.toJSONSchema(schemas[name]),
  }));
}
export function callTool(handlers: ToolHandlers, name: string, input: unknown): Envelope {
  return Object.hasOwn(schemas, name)
    ? handlers.handle(name as ToolName, input)
    : { ok: false, tool: name, error: { code: 'ERR_UNKNOWN_TOOL', message: 'Unknown tool' } };
}

import { it, expect } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { createServer, ToolHandlers, GraphCache } from '../src/index.js';
const time = {
  localIso: '1990-06-15T12:00:00',
  ianaTimeZone: 'Asia/Shanghai',
  latitudeDeg: 31.23,
  longitudeDeg: 121.47,
};
const natal = { time, gender: 'male', systems: ['bazi'] };
it('discovers tools/resources and handles natal/invalid dates through MCP', async () => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  const server = createServer();
  const client = new Client({ name: 'test', version: '1.0.0' }, { capabilities: {} });
  await server.connect(a);
  await client.connect(b);
  try {
    expect((await client.listTools()).tools).toHaveLength(16);
    expect((await client.listResources()).resources).toHaveLength(2);
    expect(
      (await client.callTool({ name: 'destiny_calculate_natal', arguments: natal })).isError,
    ).toBe(false);
    const invalid = await client.callTool({
      name: 'destiny_calculate_natal',
      arguments: { ...natal, time: { ...time, localIso: '1990-02-30T12:00:00' } },
    });
    expect(invalid.isError).toBe(true);
    expect(JSON.stringify(invalid)).toContain('ERR_INVALID_CALENDAR_DATE');
    expect(
      (await client.callTool({ name: 'destiny_calculate_natal', arguments: {} })).isError,
    ).toBe(true);
  } finally {
    await client.close();
    await server.close();
  }
});
it('reuses graphs and reports misses', () => {
  const h = new ToolHandlers();
  const result = h.handle('destiny_calculate_natal', natal);
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error('Natal failed');
  expect(h.handle('destiny_project_kline', { graphHash: result.graphHash }).ok).toBe(true);
  expect(
    h.handle('destiny_verify_ai_claims', {
      graphHash: result.graphHash,
      text: 'node[bazi:b1:natal_chart].missing = true',
    }).ok,
  ).toBe(true);
  expect(h.handle('destiny_master_workbench', { graphHash: 'absent' })).toMatchObject({
    ok: false,
    error: { code: 'ERR_GRAPH_CACHE_MISS' },
  });
  expect(() => new GraphCache(65)).toThrow();
});
it('starts a real stdio child and negotiates protocol without stdout pollution', async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['packages/mcp-server/dist/bin.js'],
    stderr: 'pipe',
  });
  const client = new Client({ name: 'stdio-test', version: '1.0.0' }, { capabilities: {} });
  try {
    await client.connect(transport);
    expect((await client.listTools()).tools).toHaveLength(16);
  } finally {
    await client.close();
  }
});
import { DEFAULT_ORTHODOX_PROFILE } from 'destiny-core';
it('calls every aggregated tool normal path', async () => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  const server = createServer();
  const client = new Client({ name: 'all-tools', version: '1' }, { capabilities: {} });
  await server.connect(a);
  await client.connect(b);
  async function call(name: string, args: Record<string, unknown>) {
    const result = await client.callTool({ name, arguments: args });
    const contents = result.content as { type: string; text: string }[];
    const envelope = JSON.parse(contents[0]?.text ?? '{}') as { ok: boolean; graphHash: string };
    expect(envelope.ok, JSON.stringify(result)).toBe(true);
    return envelope;
  }
  try {
    const graph = await call('destiny_calculate_natal', natal);
    const graphHash = graph.graphHash;
    await call('destiny_calculate_divination', {
      time,
      system: 'tarot',
      questionDomain: 'career_official',
      seed: 'test',
      castingInput: { spread: 'timeline' },
    });
    await call('destiny_calculate_environment', { time, system: 'almanac', input: {} });
    await call('destiny_project_kline', { graphHash });
    await call('destiny_project_synastry', {
      graphHash,
      otherGraphHash: graphHash,
      scenario: 'romance',
    });
    await call('destiny_advise_naming', { graphHash, kind: 'brand', brandName: '清源' });
    await call('destiny_elect_auspicious', {
      activity: 'travel',
      candidates: [time],
      participantGraphHashes: [graphHash],
    });
    await call('destiny_compare_rule_profiles', {
      time,
      leftProfile: DEFAULT_ORTHODOX_PROFILE,
      rightProfile: DEFAULT_ORTHODOX_PROFILE,
    });
    await call('destiny_master_workbench', { graphHash });
    await call('destiny_lookup_canon', { clauseKeys: ['kernel:boundary.shichen_crossing'] });
    await call('destiny_search_rag_cases', { graphHash });
    await call('destiny_verify_ai_claims', {
      graphHash,
      text: 'node[bazi:b1:natal_chart].missing = true',
    });
  } finally {
    await client.close();
    await server.close();
  }
});
import { executeDestinyDag, baziPlugin } from 'destiny-core';
it('evicts least recently used graph and refreshes accesses', () => {
  const cache = new GraphCache(2);
  const graph = executeDestinyDag({
    time,
    plugins: [baziPlugin],
    systemInputs: { bazi: { gender: 'male' } },
  });
  cache.put({ ...graph, graphHash: 'a' });
  cache.put({ ...graph, graphHash: 'b' });
  cache.get('a');
  cache.put({ ...graph, graphHash: 'c' });
  expect(() => cache.get('b')).toThrow();
  expect(cache.get('a').graphHash).toBe('a');
});
it('serves the three native v1.2 tools with validation', () => {
  const h = new ToolHandlers();
  expect(h.handle('destiny_resolve_mansion27', { time }).ok).toBe(true);
  expect(h.handle('destiny_evaluate_mansion27_relation', { left: 0, right: 3 }).ok).toBe(true);
  expect(
    h.handle('destiny_bazhai_personal_directions', { birthYear: 1990, gender: 'male' }).ok,
  ).toBe(true);
  expect(h.handle('destiny_evaluate_mansion27_relation', { left: -1, right: 3 }).ok).toBe(false);
});

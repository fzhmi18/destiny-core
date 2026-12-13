import { it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { examples, listTools } from '../src/tools/registry.js';
import type { DestinyGraph } from 'destiny-core';
import type { Envelope } from '../src/core/contracts.js';
const cli = 'packages/mcp-server/dist/cli.js';
const skill = 'skills/destiny-core/scripts/run-destiny.mjs';
function run(path: string, args: string[], input?: string) {
  return spawnSync(process.execPath, [path, ...args], {
    input,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}
async function connect() {
  const client = new Client({ name: 'cli-parity', version: '1' }, { capabilities: {} });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ['packages/mcp-server/dist/bin.js'],
      stderr: 'pipe',
    }),
  );
  return client;
}
async function mcp(client: Client, tool: string, input: Record<string, unknown>) {
  const result = await client.callTool({ name: tool, arguments: input });
  const contents = result.content as { text: string }[];
  return contents[0]?.text ?? '';
}
const time = examples.destiny_calculate_natal.time;
const systems: [string, Record<string, unknown>][] = [
  ...['bazi', 'ziwei', 'astrology', 'qizheng'].map((system): [string, Record<string, unknown>] => [
    'destiny_calculate_natal',
    { ...examples.destiny_calculate_natal, systems: [system] },
  ]),
  ...['liuyao', 'qimen', 'meihua', 'liuren', 'tarot'].map(
    (system): [string, Record<string, unknown>] => [
      'destiny_calculate_divination',
      {
        time,
        system,
        questionDomain: 'career_official',
        seed: 'phase6b',
        ...(system === 'meihua'
          ? {
              castingInput: {
                cast: { method: 'direction', upperPalace: 1, lowerPalace: 9, moving: 2 },
              },
            }
          : {}),
      },
    ],
  ),
  ...['fengshui', 'almanac', 'taiyi'].map((system): [string, Record<string, unknown>] => [
    'destiny_calculate_environment',
    { time, system, input: system === 'fengshui' ? { sittingDegrees: 0 } : {} },
  ]),
];
for (const [index, [tool, base]] of systems.entries()) {
  it(`matches actual stdio MCP/CLI/Skill bytes for system ${index}`, async () => {
    const client = await connect();
    try {
      // Reproducible varied birth minutes, rather than flaky unseeded randomness.
      const input = {
        ...base,
        time: {
          ...(time as object),
          localIso: `1990-06-15T12:${String((index * 17 + 7) % 60).padStart(2, '0')}:00`,
        },
      };
      const expected = await mcp(client, tool, input);
      expect(JSON.parse(expected).ok, expected).toBe(true);
      for (const path of [cli, skill]) {
        const result = run(path, ['call', tool, '--stdin'], JSON.stringify(input));
        expect(result.status, result.stderr).toBe(0);
        expect(result.stdout.trim()).toBe(expected);
      }
    } finally {
      await client.close();
    }
  }, 30000);
}
it('matches all 12 tools including cached participant operations in a CLI session', async () => {
  const client = await connect();
  try {
    const first = JSON.parse(
      await mcp(client, 'destiny_calculate_natal', examples.destiny_calculate_natal),
    ) as { graphHash: string };
    const requests = listTools().map(({ name }) => ({ tool: name, input: { ...examples[name] } }));
    const synastry = requests.find((r) => r.tool === 'destiny_project_synastry');
    if (!synastry) throw new Error('Missing synastry');
    synastry.input.otherGraphHash = first.graphHash;
    const election = requests.find((r) => r.tool === 'destiny_elect_auspicious');
    if (election) election.input.participantGraphHashes = [first.graphHash];
    const expected: string[] = [];
    for (const request of requests) expected.push(await mcp(client, request.tool, request.input));
    expect(expected.every((s) => JSON.parse(s).ok)).toBe(true);
    for (const path of [cli, skill]) {
      const result = run(
        path,
        ['session', '--stdin'],
        requests.map((r) => JSON.stringify(r)).join('\n') + '\n',
      );
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout.trim().split(/\r?\n/u)).toEqual(expected);
    }
  } finally {
    await client.close();
  }
}, 30000);
it('completes Skill natal/canon/cases/claim correction loop through all transports', async () => {
  const client = await connect();
  try {
    const natal = examples.destiny_calculate_natal;
    const response = JSON.parse(await mcp(client, 'destiny_calculate_natal', natal)) as Envelope;
    if (!response.ok) throw new Error('Natal failed');
    const graph = response.data as DestinyGraph;
    const clauseKeys = [...new Set(graph.nodes.flatMap((n) => n.clauseKeys))].slice(0, 64);
    expect(clauseKeys.length).toBeGreaterThan(0);
    const claims = [
      { claimId: 'fact', assertionPredicate: { kind: 'has_node', nodeId: graph.nodes[0]?.nodeId } },
      {
        claimId: 'hallucination',
        assertionPredicate: { kind: 'has_node', nodeId: 'invented:nonexistent' },
      },
    ];
    const requests = [
      { tool: 'destiny_calculate_natal', input: natal },
      { tool: 'destiny_lookup_canon', input: { clauseKeys, locale: 'en' } },
      { tool: 'destiny_search_rag_cases', input: { natal, topK: 3 } },
      { tool: 'destiny_verify_ai_claims', input: { natal, claims } },
      { tool: 'destiny_verify_ai_claims', input: { natal, claims: [claims[0]] } },
    ];
    const expected: string[] = [];
    for (const r of requests) expected.push(await mcp(client, r.tool, r.input));
    const verification = JSON.parse(expected[3] ?? '{}') as { data: { verified: boolean }[] };
    expect(verification.data.map((r) => r.verified)).toEqual([true, false]);
    expect(JSON.parse(expected[4] ?? '{}').data[0].verified).toBe(true);
    for (const path of [cli, skill]) {
      const result = run(
        path,
        ['session', '--stdin'],
        requests.map((r) => JSON.stringify(r)).join('\n') + '\n',
      );
      expect(result.status).toBe(0);
      expect(result.stdout.trim().split(/\r?\n/u)).toEqual(expected);
    }
  } finally {
    await client.close();
  }
}, 30000);
it('discovers exact schemas and reports malformed inputs and unknown tools', () => {
  expect(JSON.parse(run(skill, ['list-tools', '--json']).stdout)).toHaveLength(15);
  for (const tool of listTools()) {
    expect(JSON.parse(run(cli, ['schema', tool.name]).stdout).inputSchema).toEqual(
      tool.inputSchema,
    );
  }
  for (const args of [
    ['call', 'absent', '--input', '{}'],
    ['call', 'destiny_calculate_natal', '--input', '{'],
    ['call', 'destiny_calculate_natal', '--input', '{}'],
    ['call', 'destiny_calculate_natal', '--input-file', 'absent.json'],
  ]) {
    const result = run(skill, args);
    expect(result.status).not.toBe(0);
    expect(JSON.parse(result.stdout).ok).toBe(false);
  }
}, 30000);
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
it('accepts UTF-8 BOM input files with spaces from an unrelated cwd', () => {
  const directory = mkdtempSync(join(tmpdir(), 'destiny skill '));
  try {
    const input = join(directory, 'natal input.json');
    writeFileSync(input, '\uFEFF' + JSON.stringify(examples.destiny_calculate_natal));
    const result = spawnSync(
      process.execPath,
      [resolve(skill), 'call', 'destiny_calculate_natal', '--input-file', input],
      { cwd: directory, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
    );
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout).ok).toBe(true);
  } finally {
    rmSync(directory, { recursive: true });
  }
});
it('continues a session after errors while retaining nonzero exit status', () => {
  const result = run(
    skill,
    ['session', '--stdin'],
    'null\n{"tool":"absent","input":{}}\n' +
      JSON.stringify({ tool: 'destiny_calculate_natal', input: examples.destiny_calculate_natal }) +
      '\n',
  );
  expect(result.status).toBe(1);
  expect(
    result.stdout
      .trim()
      .split(/\r?\n/u)
      .map((s) => JSON.parse(s).ok),
  ).toEqual([false, false, true]);
});

#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';
import { ToolHandlers } from './core/handlers.js';
import { callTool, listTools, examples } from './tools/registry.js';
import type { ToolName } from './tools/schemas.js';
const handlers = new ToolHandlers();
function output(value: unknown) {
  stdout.write(JSON.stringify(value) + '\n');
}
function invoke(name: string, input: unknown) {
  const result = callTool(handlers, name, input);
  output(result);
  if (!result.ok) process.exitCode = 1;
}
async function readInput(args: string[]): Promise<unknown> {
  if (args.length === 1 && args[0] === '--stdin') {
    let text = '';
    for await (const chunk of stdin) text += String(chunk);
    return JSON.parse(text.replace(/^\uFEFF/u, '')) as unknown;
  }
  if (args.length !== 2 || !args[1])
    throw new Error('Supply exactly one of --input JSON, --input-file PATH, --stdin');
  const text =
    args[0] === '--input-file'
      ? await readFile(args[1], 'utf8')
      : args[0] === '--input'
        ? args[1]
        : undefined;
  if (text === undefined) throw new Error('Unknown input option');
  return JSON.parse(text.replace(/^\uFEFF/u, '')) as unknown;
}
async function session() {
  const lines = createInterface({ input: stdin, crlfDelay: Infinity });
  for await (const line of lines) {
    try {
      const request = JSON.parse(line) as { tool?: unknown; input?: unknown };
      if (typeof request.tool !== 'string') throw new Error('Session line requires tool and input');
      invoke(request.tool, request.input);
    } catch (error) {
      fail(error);
    }
  }
}
function fail(error: unknown) {
  output({
    ok: false,
    error: {
      code: 'ERR_CLI_INPUT',
      message: error instanceof Error ? error.message : 'CLI failed',
    },
  });
  process.exitCode = 1;
}
function showSchema(name: string | undefined, args: string[]) {
  if (!name || args.length) throw new Error('Usage: schema TOOL');
  const tool = listTools().find((t) => t.name === name);
  if (!tool) {
    invoke(name, {});
    return;
  }
  output({ ...tool, exampleInput: examples[name as ToolName] });
}
async function main() {
  const [command, name, ...args] = process.argv.slice(2);
  if (command === 'list-tools' && args.length === 0 && (name === undefined || name === '--json')) {
    if (name === '--json') output(listTools());
    else
      stdout.write(
        listTools()
          .map((t) => `${t.name}: ${t.description}`)
          .join('\n') + '\n',
      );
    return;
  }
  if (command === 'schema') {
    showSchema(name, args);
    return;
  }
  if (command === 'session' && name === '--stdin' && args.length === 0) {
    await session();
    return;
  }
  if (command !== 'call' || !name)
    throw new Error(
      'Usage: destiny-cli list-tools [--json] | schema TOOL | call TOOL --input JSON/--input-file PATH/--stdin | session --stdin',
    );
  invoke(name, await readInput(args));
}
main().catch(fail);

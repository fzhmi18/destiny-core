#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './index.js';
try {
  await createServer().connect(new StdioServerTransport());
} catch {
  process.stderr.write('MCP server startup failed\n');
  process.exitCode = 1;
}

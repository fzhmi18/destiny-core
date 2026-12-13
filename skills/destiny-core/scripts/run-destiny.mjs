#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { URL, fileURLToPath } from 'node:url';
import process from 'node:process';
const cli =
  process.env.DESTINY_CORE_CLI ??
  fileURLToPath(new URL('../../../packages/mcp-server/dist/cli.js', import.meta.url));
if (!existsSync(cli)) {
  process.stdout.write(
    JSON.stringify({
      ok: false,
      error: {
        code: 'ERR_CLI_NOT_BUILT',
        message:
          'Build destiny-core and mcp-server first, or set DESTINY_CORE_CLI to the absolute dist/cli.js path.',
      },
    }) + '\n',
  );
  process.exitCode = 1;
} else {
  const child = spawn(process.execPath, [cli, ...process.argv.slice(2)], { stdio: 'inherit' });
  child.on('error', (error) => {
    process.stdout.write(
      JSON.stringify({ ok: false, error: { code: 'ERR_CLI_START', message: error.message } }) +
        '\n',
    );
    process.exitCode = 1;
  });
  child.on('exit', (code, signal) => {
    process.exitCode = signal ? 1 : (code ?? 1);
  });
}

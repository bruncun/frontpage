// Before a session stops: type check and test. Nx caching skips unchanged projects.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { stop_hook_active: alreadyBlocked } = JSON.parse(readFileSync(0, 'utf8'));
if (alreadyBlocked) process.exit(0);

const result = spawnSync('pnpm', ['exec', 'nx', 'run-many', '-t', 'typecheck', 'test'], {
  cwd: process.env.CLAUDE_PROJECT_DIR,
  encoding: 'utf8',
});

if (result.status !== 0) {
  const output = result.stdout + result.stderr;
  console.error(`Type check or tests fail:\n${output.slice(-4000)}`);
  process.exit(2);
}

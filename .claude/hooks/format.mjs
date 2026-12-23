// Formats and lints the file that was just edited. Lint errors go back to the agent.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { tool_input: input = {} } = JSON.parse(readFileSync(0, 'utf8'));
const file = input.file_path ?? '';
const root = process.env.CLAUDE_PROJECT_DIR;

const run = (args) => spawnSync('pnpm', ['exec', ...args], { cwd: root, encoding: 'utf8' });

if (!file.startsWith(`${root}/`)) process.exit(0);

const results = [];
if (/\.(?:ts|tsx|js|mjs)$/.test(file))
  results.push(run(['eslint', '--fix', '--max-warnings', '0', '--no-warn-ignored', file]));
if (/\/(?:apps|libs)\/.*\.css$/.test(file)) results.push(run(['stylelint', '--fix', file]));
results.push(run(['prettier', '--write', '--ignore-unknown', file]));

const failed = results.filter((result) => result.status !== 0);
if (failed.length > 0) {
  console.error(failed.map((result) => `${result.stdout}${result.stderr}`).join('\n'));
  process.exit(2);
}

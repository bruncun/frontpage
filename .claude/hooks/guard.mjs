// Blocks secret edits and pushes to main. Asks the user before gate edits and PR merges.
// A safety net, not a security boundary: a shell command can get around it. CI and branch
// protection are the real controls.
import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';

const { tool_name: tool, tool_input: input = {} } = JSON.parse(readFileSync(0, 'utf8'));

const block = (reason) => {
  console.error(reason);
  process.exit(2);
};

const ask = (reason) => {
  const decision = {
    hookEventName: 'PreToolUse',
    permissionDecision: 'ask',
    permissionDecisionReason: reason,
  };
  console.log(JSON.stringify({ hookSpecificOutput: decision }));
  process.exit(0);
};

const gateFile =
  /(?:^|\/)(?:\.github\/|\.claude\/(?:hooks\/|settings)|\.husky\/|scripts\/|eslint\.config|tsconfig[^/]*\.json|vitest\.[^/]*\.ts|\.stylelintrc|\.lintstagedrc|knip\.json|lighthouserc|quality-baseline)/;

const pushesMain = (part) =>
  /\bgit\b/.test(part) && /\bpush\b/.test(part) && /[\s:]main\b/.test(part);

if (tool === 'Bash') {
  const command = input.command ?? '';
  if (command.split(/[;&|\n]/).some(pushesMain)) {
    block('Do not push to main. Open a pull request.');
  }
  if (/\bgh\s+pr\s+merge\b/.test(command)) ask('The user merges pull requests.');
} else {
  const path = input.file_path ?? '';
  const name = basename(path);
  if (/^\.env(?:\..+)?$/.test(name) && name !== '.env.example') {
    block('Do not edit secret files. Ask the user to do it.');
  }
  if (gateFile.test(relative(process.env.CLAUDE_PROJECT_DIR ?? '', path))) {
    ask('This file is a quality gate. State why it must change.');
  }
}

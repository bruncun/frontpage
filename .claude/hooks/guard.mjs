// Blocks edits to secret files and direct pushes to main. Exit code 2 blocks the tool call.
// This is a safety net, not a security boundary: branch protection is the real control.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const { tool_name: tool, tool_input: input = {} } = JSON.parse(readFileSync(0, 'utf8'));

const block = (reason) => {
  console.error(reason);
  process.exit(2);
};

if (tool === 'Bash') {
  const command = input.command ?? '';
  if (/\bgit\b[^;&|]*\bpush\b[^;&|]*[\s:]main\b/.test(command)) {
    block('Do not push to main. Open a pull request.');
  }
} else {
  const name = basename(input.file_path ?? '');
  if (/^\.env(\..+)?$/.test(name) && name !== '.env.example') {
    block('Do not edit secret files. Ask the user to do it.');
  }
}

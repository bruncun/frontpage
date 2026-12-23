// Proves that the gates still catch faults: each sample below must fail with the given rule.
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = dirname(import.meta.dirname);
const base = 'apps/web/src/features';
const directories = ['gate-a', 'gate-b'].map((name) => join(root, base, name));

const samples = {
  'gate-a/value.ts': { code: 'export const value = 1;\n' },
  'gate-b/isolation.ts': {
    code: "export { value } from '../gate-a/value';\n",
    rule: 'import/no-restricted-paths',
  },
  'gate-b/assertion.ts': {
    code: 'export const toText = (input: unknown) => input as string;\n',
    rule: '@typescript-eslint/no-unsafe-type-assertion',
  },
  'gate-b/switch.ts': {
    code: "export function f(x: 'a' | 'b'): number {\n  switch (x) {\n    case 'a':\n      return 1;\n  }\n  return 0;\n}\n",
    rule: '@typescript-eslint/switch-exhaustiveness-check',
  },
  'gate-b/radix.ts': {
    code: "export { Slot } from 'radix-ui';\n",
    rule: 'no-restricted-imports',
  },
  'gate-b/disable.ts': {
    code: '// eslint-disable-next-line no-console\nconsole.log(1);\n',
    rule: '@eslint-community/eslint-comments/require-description',
  },
};

let failures = 0;
try {
  for (const [file, { code }] of Object.entries(samples)) {
    mkdirSync(dirname(join(root, base, file)), { recursive: true });
    writeFileSync(join(root, base, file), code);
  }
  const run = spawnSync('pnpm', ['exec', 'eslint', '--format', 'json', ...directories], {
    cwd: root,
    encoding: 'utf8',
  });
  const results = JSON.parse(run.stdout);
  for (const [file, { rule }] of Object.entries(samples)) {
    if (rule === undefined) continue;
    const messages = results.find((result) => result.filePath.endsWith(file))?.messages ?? [];
    const caught = messages.some((message) => message.ruleId === rule);
    console.log(`${caught ? 'caught ' : 'MISSED '} ${rule}`);
    if (!caught) failures += 1;
  }
} finally {
  for (const directory of directories) rmSync(directory, { recursive: true, force: true });
}
process.exit(failures === 0 ? 0 : 1);

// Quality numbers can only improve. Also reports changes to gate files.
// Usage: node scripts/ratchet.mjs [base-ref]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const gateFiles =
  /^(?:\.github\/|\.claude\/(?:hooks\/|settings\.json)|scripts\/|eslint\.config|tsconfig|.*\/tsconfig|.*vitest\.|\.stylelintrc|knip\.json|lighthouserc|quality-baseline|\.husky\/|\.lintstagedrc)/;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const baseline = JSON.parse(readFileSync('quality-baseline.json', 'utf8'));
const problems = [];

const sources = git('ls-files', '-z', '--', 'apps', 'libs')
  .split('\0')
  .filter((file) => /\.(?:ts|tsx|js|mjs|css)$/.test(file));
const disable = /eslint-disable|stylelint-disable|@ts-ignore|@ts-expect-error|@ts-nocheck/g;
const count = sources.reduce(
  (sum, file) => sum + (readFileSync(file, 'utf8').match(disable)?.length ?? 0),
  0,
);
if (count > baseline.disableComments) {
  problems.push(`Disable comments: ${count}, allowed: ${baseline.disableComments}.`);
}

const [baseRef] = process.argv.slice(2);
if (baseRef !== undefined) {
  const files = git('diff', '--name-only', `${baseRef}...HEAD`).split('\n').filter(Boolean);
  for (const file of files.filter((name) => gateFiles.test(name))) {
    console.log(`::warning file=${file}::This PR changes a quality gate. Review it with care.`);
  }
  if (git('ls-tree', '--name-only', baseRef, 'quality-baseline.json') !== '') {
    const before = JSON.parse(git('show', `${baseRef}:quality-baseline.json`));
    if (baseline.coverage < before.coverage) problems.push('The coverage limit went down.');
    if (baseline.disableComments > before.disableComments) {
      problems.push('The disable comment limit went up.');
    }
  }
}

for (const problem of problems) console.error(problem);
process.exit(problems.length === 0 ? 0 : 1);

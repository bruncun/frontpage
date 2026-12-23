import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import nx from '@nx/eslint-plugin';
import vitest from '@vitest/eslint-plugin';
import prettier from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';
import jestDom from 'eslint-plugin-jest-dom';
import a11y from 'eslint-plugin-jsx-a11y';
import playwright from 'eslint-plugin-playwright';
import reactHooks from 'eslint-plugin-react-hooks';
import regexp from 'eslint-plugin-regexp';
import sonarjs from 'eslint-plugin-sonarjs';
import storybook from 'eslint-plugin-storybook';
import testingLibrary from 'eslint-plugin-testing-library';
import { defineConfig, globalIgnores } from 'eslint/config';
import { existsSync, readdirSync } from 'node:fs';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const root = import.meta.dirname;
const web = './apps/web/src';
const featuresDir = `${root}/apps/web/src/features`;

/** Read from disk, so that a new feature is isolated without a config change. */
const features = existsSync(featuresDir)
  ? readdirSync(featuresDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : [];

/** Bulletproof-react flow: shared -> features -> app. Features do not import each other. */
const zones = [
  ...features.map((feature) => ({
    target: `${web}/features/${feature}`,
    from: `${web}/features`,
    except: [`./${feature}`],
  })),
  { target: `${web}/features`, from: `${web}/app` },
  ...['components', 'lib', 'testing'].map((dir) => ({
    target: `${web}/${dir}`,
    from: [`${web}/features`, `${web}/app`],
  })),
];

export default defineConfig(
  globalIgnores([
    '**/node_modules',
    '**/.next',
    '**/coverage',
    '**/storybook-static',
    '**/next-env.d.ts',
    '**/playwright-report',
    '**/test-results',
    '.nx',
  ]),
  js.configs.recommended,
  comments.recommended,
  sonarjs.configs.recommended,
  regexp.configs['flat/recommended'],
  {
    rules: {
      '@eslint-community/eslint-comments/require-description': 'error',
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: root } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/strict-boolean-expressions': 'error',
      '@typescript-eslint/no-unsafe-type-assertion': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { '@nx': nx, import: importPlugin },
    settings: { 'import/resolver': { typescript: { project: `${root}/apps/web/tsconfig.json` } } },
    rules: {
      complexity: ['error', 10],
      'max-depth': ['error', 3],
      'max-params': ['error', 3],
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      'import/no-cycle': 'error',
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'import/no-restricted-paths': ['error', { basePath: root, zones }],
      '@nx/enforce-module-boundaries': [
        'error',
        {
          allow: ['.*/vitest\\.shared\\.ts$'],
          depConstraints: [
            { sourceTag: 'type:app', onlyDependOnLibsWithTags: ['type:ui', 'type:lib'] },
            { sourceTag: 'type:ui', onlyDependOnLibsWithTags: ['type:ui'] },
            { sourceTag: 'type:lib', onlyDependOnLibsWithTags: ['type:lib'] },
          ],
        },
      ],
    },
  },
  { files: ['**/*.tsx'], extends: [a11y.flatConfigs.strict] },
  // Also `.ts`: custom hooks live there.
  { files: ['**/*.{ts,tsx}'], extends: [reactHooks.configs.flat.recommended] },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    extends: [next.configs['core-web-vitals']],
    settings: { next: { rootDir: `${root}/apps/web` } },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    extends: [
      vitest.configs.recommended,
      testingLibrary.configs['flat/react'],
      jestDom.configs['flat/recommended'],
    ],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  },
  { files: ['apps/web/e2e/**/*.ts'], extends: [playwright.configs['flat/recommended']] },
  ...storybook.configs['flat/recommended'],
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['radix-ui', 'radix-ui/*', '@radix-ui/*'],
              message: 'Import the component from @frontpage/ui. Add it there if it is missing.',
            },
          ],
        },
      ],
    },
  },
  {
    // Tooling scripts run `git` and `pnpm` from PATH on purpose.
    files: ['scripts/**', '.claude/hooks/**'],
    rules: { 'sonarjs/no-os-command-from-path': 'off' },
  },
  prettier,
);

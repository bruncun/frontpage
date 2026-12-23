import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import nx from '@nx/eslint-plugin';
import prettier from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';
import jest from 'eslint-plugin-jest';
import a11y from 'eslint-plugin-jsx-a11y';
import playwright from 'eslint-plugin-playwright';
import reactHooks from 'eslint-plugin-react-hooks';
import testingLibrary from 'eslint-plugin-testing-library';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const root = import.meta.dirname;
const features = ['auth', 'feeds', 'items', 'reader', 'search', 'digest', 'preferences'];
const web = './apps/web/src';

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
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: root } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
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
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'import/no-restricted-paths': ['error', { basePath: root, zones }],
      '@nx/enforce-module-boundaries': [
        'error',
        {
          allow: ['.*/jest\\.preset\\.js$'],
          depConstraints: [
            { sourceTag: 'type:app', onlyDependOnLibsWithTags: ['type:ui', 'type:lib'] },
            { sourceTag: 'type:ui', onlyDependOnLibsWithTags: ['type:ui'] },
            { sourceTag: 'type:lib', onlyDependOnLibsWithTags: ['type:lib'] },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.tsx'],
    extends: [a11y.flatConfigs.strict, reactHooks.configs.flat.recommended],
  },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    extends: [next.configs['core-web-vitals']],
    settings: { next: { rootDir: `${root}/apps/web` } },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    extends: [jest.configs['flat/recommended'], testingLibrary.configs['flat/react']],
    rules: { 'max-lines': 'off' },
  },
  { files: ['apps/web/e2e/**/*.ts'], extends: [playwright.configs['flat/recommended']] },
  prettier,
);

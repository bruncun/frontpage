import { playwright } from '@vitest/browser-playwright';
import { fileURLToPath } from 'node:url';
import type { ViteUserConfig } from 'vitest/config';
import baseline from './quality-baseline.json' with { type: 'json' };

type TestOptions = NonNullable<ViteUserConfig['test']>;

const limit = baseline.coverage;

/** Component tests run in a real browser. Local runs use the installed Chrome. */
/** A function, because Vitest changes the object it receives. */
export const browser = (): NonNullable<TestOptions['browser']> => ({
  enabled: true,
  headless: true,
  screenshotFailures: false,
  provider: playwright(
    process.env['CI'] === undefined ? { launchOptions: { channel: 'chrome' } } : {},
  ),
  instances: [{ browser: 'chromium' }],
});

export const setupFiles = [fileURLToPath(new URL('./vitest.setup.ts', import.meta.url))];

export const coverage: NonNullable<TestOptions['coverage']> = {
  provider: 'v8',
  include: ['src/**/*.{ts,tsx}'],
  exclude: ['**/*.{test,stories}.{ts,tsx}', '**/*.d.ts', '**/layout.tsx'],
  thresholds: { branches: limit, functions: limit, lines: limit, statements: limit },
};

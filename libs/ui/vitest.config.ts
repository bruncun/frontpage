import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { browser, coverage, setupFiles } from '../../vitest.shared.ts';

const configDir = fileURLToPath(new URL('./.storybook', import.meta.url));

export default defineConfig({
  test: {
    coverage,
    projects: [
      {
        plugins: [react()],
        test: { name: 'unit', include: ['src/**/*.test.tsx'], browser: browser(), setupFiles },
      },
      {
        plugins: [storybookTest({ configDir })],
        test: { name: 'storybook', browser: browser() },
      },
    ],
  },
});

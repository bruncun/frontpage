import { defineConfig } from 'vitest/config';
import { coverage } from '../../vitest.shared.ts';

export default defineConfig({
  test: { coverage, environment: 'node', include: ['src/**/*.test.ts'] },
});

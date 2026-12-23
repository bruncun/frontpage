import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  forbidOnly: process.env['CI'] !== undefined,
  use: { baseURL: 'http://localhost:3100' },
  // Local runs use the installed Chrome, so no browser download is necessary. CI installs Chromium.
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(process.env['CI'] === undefined ? { channel: 'chrome' } : {}),
      },
    },
  ],
  webServer: {
    command: 'pnpm build && pnpm start --port 3100',
    url: 'http://localhost:3100',
    reuseExistingServer: process.env['CI'] === undefined,
  },
});

import { defineConfig, devices } from '@playwright/test';

const runningServer = process.env.PLAYWRIGHT_BASE_URL;
export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  workers: 2,
  fullyParallel: true,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: runningServer ?? 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
  },
  webServer: runningServer
    ? undefined
    : {
        command: 'npm run dev -- --hostname 127.0.0.1 --port 3100',
        url: 'http://127.0.0.1:3100',
        timeout: 90_000,
        reuseExistingServer: !process.env.CI,
      },
});

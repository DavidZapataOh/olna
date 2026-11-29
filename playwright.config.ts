import { defineConfig, devices } from '@playwright/test';
import { testDatabaseUrl } from './db/test-database';

process.loadEnvFile('.env.local');
process.env.DATABASE_URL = testDatabaseUrl(process.env.DATABASE_URL!);

const baseURL = 'http://localhost:3210';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
  webServer: {
    command: 'npm run build && npm run start',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});

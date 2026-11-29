import { defineConfig, devices } from '@playwright/test';
import { testDatabaseUrl } from './db/test-database';

process.loadEnvFile('.env.local');
process.env.DATABASE_URL = testDatabaseUrl(process.env.DATABASE_URL!);

// Its own port and never a reused server: a dev server on 3210 talks to the real database.
const port = 3211;
const baseURL = `http://localhost:${port}`;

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
    command: `npm run build && npx next start -p ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});

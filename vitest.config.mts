import { loadEnv } from 'vite';
import { configDefaults, defineConfig } from 'vitest/config';
import { testDatabaseUrl } from './db/test-database';

export default defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    exclude: [...configDefaults.exclude, 'e2e/**'],
    env: { DATABASE_URL: testDatabaseUrl(loadEnv(mode, process.cwd(), '').DATABASE_URL) },
    globalSetup: './db/migrate-test-database.ts',
    fileParallelism: false,
  },
}));

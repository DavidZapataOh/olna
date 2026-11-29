import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { migrate } from 'drizzle-orm/neon-http/migrator';
import type { TestProject } from 'vitest/node';

export default async function setup(project: TestProject) {
  const url = project.config.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set for the test run');

  await migrate(drizzle({ client: neon(url) }), { migrationsFolder: './drizzle' });
}

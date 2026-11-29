import { afterEach, describe, expect, it, vi } from 'vitest';

const DATABASE_URL = 'postgresql://user:password@db.example.com/olna';

async function loadEnv(vars: Record<string, string | undefined>) {
  vi.resetModules();
  for (const [name, value] of Object.entries(vars)) vi.stubEnv(name, value);
  return (await import('./env')).env;
}

describe('env', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('accepts a complete set', async () => {
    const env = await loadEnv({ DATABASE_URL });

    expect(env.DATABASE_URL).toBe(DATABASE_URL);
  });

  it('rejects a missing DATABASE_URL', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(loadEnv({ DATABASE_URL: undefined })).rejects.toThrow('Invalid environment variables');
  });
});

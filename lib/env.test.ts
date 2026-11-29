import { afterEach, describe, expect, it, vi } from 'vitest';

const complete = {
  DATABASE_URL: 'postgresql://user:password@db.example.com/olna',
  RESEND_API_KEY: 're_test_key',
  EMAIL_FROM: 'Olna <hola@olna.co>',
  APP_URL: 'https://olna.co',
  TOKEN_PEPPER: 'p'.repeat(64),
  NEXT_PUBLIC_POSTHOG_KEY: 'phc_test_key',
  NEXT_PUBLIC_POSTHOG_HOST: 'https://eu.i.posthog.com',
};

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
    const env = await loadEnv(complete);

    expect(env.DATABASE_URL).toBe(complete.DATABASE_URL);
    expect(env.NEXT_PUBLIC_POSTHOG_HOST).toBe(complete.NEXT_PUBLIC_POSTHOG_HOST);
  });

  it('rejects a missing DATABASE_URL', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(loadEnv({ ...complete, DATABASE_URL: undefined })).rejects.toThrow(
      'Invalid environment variables',
    );
  });

  it('rejects a token pepper shorter than 32 characters', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(loadEnv({ ...complete, TOKEN_PEPPER: 'short' })).rejects.toThrow(
      'Invalid environment variables',
    );
  });
});

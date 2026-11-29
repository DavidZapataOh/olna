import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '@/db/client';
import { waitlistLeads } from '@/db/schema';
import { POST } from './route';

function post(body: unknown) {
  return POST(
    new Request('https://olna.co/api/waitlist', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

describe('POST /api/waitlist', () => {
  beforeEach(async () => {
    await db.delete(waitlistLeads);
  });

  it('stores the lead with its attribution and returns ok', async () => {
    const res = await post({
      email: 'Andres@Example.com',
      newsletter: true,
      company: '',
      source: 'close',
      utm: { source: 'whatsapp', medium: 'referral' },
      referrer: 'https://l.instagram.com/?u=x',
      landingPath: '/',
    });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
    const [stored] = await db.select().from(waitlistLeads);
    expect(stored).toMatchObject({
      email: 'andres@example.com',
      source: 'close',
      newsletter: true,
      utmSource: 'whatsapp',
      utmMedium: 'referral',
      referrerHost: 'l.instagram.com',
      landingPath: '/',
    });
  });

  it('rejects a malformed email with 422', async () => {
    const res = await post({ email: 'not-an-email', source: 'hero' });

    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ status: 'invalid' });
    expect(await db.select().from(waitlistLeads)).toHaveLength(0);
  });

  it('rejects a body that is not JSON with 400', async () => {
    const res = await post('{');

    expect(res.status).toBe(400);
  });

  it('answers ok to a filled honeypot and stores nothing', async () => {
    const res = await post({ email: 'bot@example.com', company: 'Acme', source: 'hero' });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
    expect(await db.select().from(waitlistLeads)).toHaveLength(0);
  });

  it('gives a repeated email the same answer as a new one', async () => {
    await post({ email: 'laura@example.com', source: 'hero' });
    const res = await post({ email: 'laura@example.com', source: 'hero' });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
    expect(await db.select().from(waitlistLeads)).toHaveLength(1);
  });
});

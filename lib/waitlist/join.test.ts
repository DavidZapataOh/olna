import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '@/db/client';
import { waitlistLeads } from '@/db/schema';
import { joinWaitlist, type JoinInput } from './join';

const lead: JoinInput = {
  email: 'laura@example.com',
  source: 'hero',
  newsletter: false,
  utm: { source: 'instagram', medium: 'social', campaign: 'launch' },
  referrerHost: 'instagram.com',
  landingPath: '/',
};

describe('joinWaitlist', () => {
  beforeEach(async () => {
    await db.delete(waitlistLeads);
  });

  it('stores a lead with its attribution and the consent version', async () => {
    await joinWaitlist(lead);

    const [stored] = await db.select().from(waitlistLeads);
    expect(stored).toMatchObject({
      email: 'laura@example.com',
      source: 'hero',
      newsletter: false,
      utmSource: 'instagram',
      utmMedium: 'social',
      utmCampaign: 'launch',
      utmContent: null,
      referrerHost: 'instagram.com',
      landingPath: '/',
    });
    expect(stored.consentVersion).toBeTruthy();
    expect(stored.createdAt).toBeInstanceOf(Date);
  });

  it('keeps one lead when the same email joins again with different casing', async () => {
    await joinWaitlist(lead);
    await joinWaitlist({ ...lead, email: '  Laura@Example.com ', source: 'close' });

    const stored = await db.select().from(waitlistLeads);
    expect(stored).toHaveLength(1);
    expect(stored[0].source).toBe('hero');
  });

  it('keeps one lead when the same email joins concurrently', async () => {
    await Promise.all([joinWaitlist(lead), joinWaitlist(lead), joinWaitlist(lead)]);

    expect(await db.select().from(waitlistLeads)).toHaveLength(1);
  });

  it('turns the newsletter on when a later join asks for it, and never off', async () => {
    await joinWaitlist(lead);
    await joinWaitlist({ ...lead, newsletter: true });
    await joinWaitlist({ ...lead, newsletter: false });

    const [stored] = await db.select().from(waitlistLeads);
    expect(stored.newsletter).toBe(true);
  });
});

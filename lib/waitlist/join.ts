import { sql } from 'drizzle-orm';
import { db } from '@/db/client';
import { waitlistLeads } from '@/db/schema';
import { CONSENT_VERSION } from '@/lib/consent';

export type JoinInput = {
  email: string;
  source: string;
  newsletter: boolean;
  utm?: { source?: string; medium?: string; campaign?: string; content?: string; term?: string };
  referrerHost?: string;
  landingPath?: string;
};

export async function joinWaitlist(input: JoinInput) {
  await db
    .insert(waitlistLeads)
    .values({
      email: input.email.trim().toLowerCase(),
      source: input.source,
      newsletter: input.newsletter,
      utmSource: input.utm?.source,
      utmMedium: input.utm?.medium,
      utmCampaign: input.utm?.campaign,
      utmContent: input.utm?.content,
      utmTerm: input.utm?.term,
      referrerHost: input.referrerHost,
      landingPath: input.landingPath,
      consentVersion: CONSENT_VERSION,
    })
    .onConflictDoUpdate({
      target: waitlistLeads.email,
      set: { newsletter: sql`${waitlistLeads.newsletter} or excluded.newsletter` },
    });
}

import { boolean, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const waitlistLeads = pgTable('waitlist_leads', {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  source: text().notNull(),
  newsletter: boolean().notNull().default(false),
  utmSource: text(),
  utmMedium: text(),
  utmCampaign: text(),
  utmContent: text(),
  utmTerm: text(),
  referrerHost: text(),
  landingPath: text(),
  consentVersion: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

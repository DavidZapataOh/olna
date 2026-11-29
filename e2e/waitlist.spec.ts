import { neon } from '@neondatabase/serverless';
import { expect, test } from '@playwright/test';

const sql = neon(process.env.DATABASE_URL!);

test('a visitor joins the waitlist and the lead is stored with its origin', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

  await page.goto('/?utm_source=instagram&utm_medium=social&utm_campaign=launch');
  const form = page.locator('form.wl--hero');
  await form.getByRole('button', { name: 'Avísame cuando abra' }).click();
  await form.getByLabel('Tu correo').fill(email);
  await form.getByRole('button', { name: 'Avísame' }).click();

  await expect(form.getByRole('status')).toHaveText('Listo, quedaste en la lista. Te escribimos cuando Olna abra.');
  const [lead] = await sql`select * from waitlist_leads where email = ${email}`;
  expect(lead).toMatchObject({
    source: 'hero',
    utm_source: 'instagram',
    utm_medium: 'social',
    utm_campaign: 'launch',
    landing_path: '/',
  });
  await sql`delete from waitlist_leads where email = ${email}`;
});

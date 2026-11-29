import { expect, test } from '@playwright/test';

test('speed insights script loads in production build', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('script[data-sdkn="@vercel/speed-insights/next"]')).toBeAttached();
});

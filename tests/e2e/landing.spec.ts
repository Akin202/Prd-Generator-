import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('should load and display the hero section', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });

    await expect(page).toHaveTitle(/Architect Pro/);

    // Lazy-loaded route: wait for primary CTA (nav stays mounted with this label)
    await expect(page.getByRole('button', { name: /launch app/i }).first()).toBeVisible({
      timeout: 30_000,
    });
  });

  test('should navigate to app or auth from Launch App button', async ({ page }) => {
    test.setTimeout(90_000);

    await page.goto('/', { waitUntil: 'load' });

    const launchButton = page.getByRole('button', { name: /launch app/i }).first();
    await expect(launchButton).toBeVisible({ timeout: 30_000 });
    await launchButton.click();

    // /app when Firebase is off; /auth when Firebase is on and user is signed out
    await expect(page).toHaveURL(/\/(app|auth)/, { timeout: 60_000 });
  });

  test('should have no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/', { waitUntil: 'load' });
    await page.waitForLoadState('networkidle');

    const appErrors = errors.filter(
      (e) => !e.includes('favicon') && !e.includes('analytics'),
    );
    expect(appErrors).toHaveLength(0);
  });
});

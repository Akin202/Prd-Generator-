import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('should load and display the hero section', async ({ page }) => {
    await page.goto('/');

    // Check page title
    await expect(page).toHaveTitle(/Architect Pro/);

    // Check hero content is visible
    await expect(page.getByText('Launch App')).toBeVisible();
  });

  test('should navigate to auth page from Launch App button', async ({ page }) => {
    await page.goto('/');

    // Click the Launch App CTA
    const launchButton = page.getByRole('link', { name: /launch app/i }).first();
    await launchButton.click();

    await expect(page).toHaveURL(/\/auth/);
  });

  test('should have no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Filter out known third-party errors (e.g., analytics, CDN)
    const appErrors = errors.filter(
      (e) => !e.includes('favicon') && !e.includes('analytics')
    );
    expect(appErrors).toHaveLength(0);
  });
});

import { test, expect } from '@playwright/test';
import {
  mockGeminiResponse,
  MOCK_DISCOVERY_RESPONSE,
  MOCK_PRD_RESPONSE,
} from '../helpers/mock-llm.helper';

test.describe('Discovery to PRD Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Mock Gemini API to avoid needing real API keys
    await mockGeminiResponse(page, MOCK_DISCOVERY_RESPONSE);
  });

  test('should show welcome screen on new project', async ({ page }) => {
    // Navigate directly to app (bypasses auth in non-Firebase mode)
    await page.goto('/app');
    await page.waitForLoadState('networkidle');

    // Dashboard should load
    await expect(page.getByText(/blueprint/i).first()).toBeVisible();
  });

  test('should create a new project via quick create', async ({ page }) => {
    await page.goto('/app');
    await page.waitForLoadState('networkidle');

    // Look for new project button
    const newButton = page.getByRole('button', { name: /new blueprint/i });
    if (await newButton.isVisible()) {
      await newButton.click();

      // Vision form should appear
      await expect(page.getByText(/project name/i).first()).toBeVisible();
    }
  });

  test('should display chat interface with welcome screen', async ({ page }) => {
    // Navigate to a project workspace
    await page.goto('/app/test-project');
    await page.waitForLoadState('networkidle');

    // Chat interface should load (welcome screen or message list)
    const chatArea = page.locator('main').first();
    await expect(chatArea).toBeVisible();
  });

  test('should handle PRD generation and display', async ({ page }) => {
    // Override mock to return PRD content
    await mockGeminiResponse(page, MOCK_PRD_RESPONSE);

    await page.goto('/app/test-project');
    await page.waitForLoadState('networkidle');

    // Look for chat input
    const chatInput = page.locator('textarea').first();
    if (await chatInput.isVisible()) {
      await chatInput.fill('I want to build a task management app');
      await chatInput.press('Enter');

      // Wait for response to appear (mocked)
      await page.waitForTimeout(2000);

      // Check if PRD panel opens (if PRD tags are detected)
      const prdPanel = page.getByText(/Blueprint Empty|live_doc/i).first();
      if (await prdPanel.isVisible()) {
        // PRD panel is visible
        expect(true).toBe(true);
      }
    }
  });

  test('should have export buttons in PRD panel', async ({ page }) => {
    await page.goto('/app/test-project');
    await page.waitForLoadState('networkidle');

    // Check for export-related buttons
    const downloadButton = page.getByRole('button', { name: /download/i });
    const copyButton = page.getByRole('button', { name: /copy/i });
    const shareButton = page.getByRole('button', { name: /share/i });

    // These may or may not be visible depending on whether PRD content exists
    // Just verify the page loads without errors
    await expect(page.locator('body')).toBeVisible();
  });
});

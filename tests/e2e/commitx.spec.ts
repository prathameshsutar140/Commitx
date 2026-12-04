import { test, expect } from '@playwright/test';

test.describe('CommitX End-to-End Flows', () => {
  test('navigates landing page, dashboard, README studio, and public profile', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Your Code\. Your Journey\. Your Impact\./i })).toBeVisible();

    await page.getByRole('link', { name: /Explore Analytics Dashboard/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();

    await page.getByRole('link', { name: 'README Studio' }).first().click();
    await expect(page).toHaveURL(/\/readme-studio/);
    await expect(page.locator('pre').first()).toContainText('![CommitX streak]');

    await page.goto('/u/alex-rivera-dev');
    await expect(page.getByRole('heading', { name: 'Alex Rivera' })).toBeVisible();
  });
});

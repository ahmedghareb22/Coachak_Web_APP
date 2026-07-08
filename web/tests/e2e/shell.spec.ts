import { test, expect } from '@playwright/test';

test('redirects root to Arabic locale', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/ar/);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('dir', 'rtl');
});

test('language switch updates direction', async ({ page }) => {
  await page.goto('/ar/dashboard');
  await page.getByRole('button', { name: /toggle language|تبديل اللغة/i }).click();
  await expect(page).toHaveURL(/\/en/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('theme toggle persists', async ({ page }) => {
  await page.goto('/ar/dashboard');
  const themeBtn = page.getByRole('button', { name: /toggle theme|تبديل المظهر/i });
  await themeBtn.click();
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

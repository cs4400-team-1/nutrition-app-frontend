import { test, expect } from '@playwright/test';

test('Filters get passed to results page from calculator page', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('button', { name: 'Calculator' }).click();
  await page.getByRole('textbox', { name: 'https://example.com' }).click();
  await page.getByRole('textbox', { name: 'https://example.com' }).fill('example.com');
  await page.getByRole('button', { name: 'Gluten Free' }).click();
  await expect(page.getByRole('textbox', { name: 'https://example.com' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Gluten Free' })).toBeVisible();
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByText('glutenFree')).toBeVisible();
});

test('Not passing a url will take user back to calculator page', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('button', { name: 'Calculator' }).click();
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByText('Calculator pageAddFilter')).toBeVisible();
});
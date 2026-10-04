import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'test@example.com' }).click();
  await page.getByRole('textbox', { name: 'test@example.com' }).fill('test@example.com');
  await page.getByRole('textbox', { name: '*****' }).click();
  await page.getByRole('textbox', { name: '*****' }).fill('password1');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
});

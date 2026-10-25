import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('button', { name: 'Profile' }).click();
  page.on('dialog', async dialog => {
    console.log(`Dialog message: ${dialog.message()}`);
    dialog.dismiss().catch(() => {});
  });
  await page.getByText('Change name').click();
  page.once('dialog', async dialog => {
    console.log(`Dialog message: ${dialog.message()}`);
    dialog.dismiss().catch(() => {});
  });
  await page.getByText('Change email').click();
  await page.getByText('Change language').click();
  await page.getByText('Change theme').click();
  await page.getByText('Change theme').click();
  await page.getByText('Change theme').click();
  await page.getByText('Delete Account').click();
});
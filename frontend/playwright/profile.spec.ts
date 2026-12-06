import { test, expect } from '@playwright/test';

test('Change name updates the name on the page', async ({ page }) => {
  await page.goto('http://localhost:5173/user');
  page.once('dialog', (dialog) => dialog.accept('New Name'));

  await page.getByText('Change name').click();

  await expect(page.locator('#userName')).toHaveText('New Name');
});

test('Change email updates the email on the page', async ({ page }) => {
  await page.goto('http://localhost:5173/user');
  page.once('dialog', (dialog) => dialog.accept('new@example.com'));

  await page.getByText('Change email').click();

  await expect(page.locator('#email')).toHaveText('new@example.com');
});

test('Change theme cycles System to Light to Dark', async ({ page }) => {
  await page.goto('http://localhost:5173/user');

  await expect(page.locator('#theme')).toHaveText('System');

  await page.getByText('Change theme').click();
  await expect(page.locator('#theme')).toHaveText('Light');

  await page.getByText('Change theme').click();
  await expect(page.locator('#theme')).toHaveText('Dark');

  await page.getByText('Change theme').click();
  await expect(page.locator('#theme')).toHaveText('System');
});

test('Change language and Delete Account log their action', async ({ page }) => {
  await page.goto('http://localhost:5173/user');

  // These two only log for now, so the console is all we can check
  const logs: string[] = [];
  page.on('console', (message) => logs.push(message.text()));

  await page.getByText('Change language').click();
  await page.getByText('Delete Account').click();

  await expect
    .poll(() => logs.filter((line) => line.includes('clicked')).length)
    .toBe(2);
});

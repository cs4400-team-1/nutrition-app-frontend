import { test, expect, type Page } from '@playwright/test';

// Supabase isn't reachable in tests, so we answer the sign in call ourselves.
async function mockSignIn(page: Page, status: number, body: object) {
  await page.route('**/auth/v1/token**', (route) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) }),
  );
}

const session = {
  access_token: 'fake-access-token',
  token_type: 'bearer',
  expires_in: 3600,
  refresh_token: 'fake-refresh-token',
  user: {
    id: '11111111-1111-1111-1111-111111111111',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'test@example.com',
    email_confirmed_at: '2026-01-01T00:00:00Z',
    app_metadata: {},
    user_metadata: { name: 'Test User' },
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
};

test('Signing in with the right password goes to the calculator', async ({ page }) => {
  await mockSignIn(page, 200, session);
  await page.goto('http://localhost:5173/sign-in');

  await page.getByPlaceholder('test@example.com').fill('test@example.com');
  await page.getByPlaceholder('*****').fill('password1');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();

  await expect(page).toHaveURL(/\/calculator$/i);
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
});

test('Signing in with a bad password shows an error', async ({ page }) => {
  await mockSignIn(page, 400, {
    code: 400,
    error_code: 'invalid_credentials',
    msg: 'Invalid login credentials',
  });
  await page.goto('http://localhost:5173/sign-in');

  await page.getByPlaceholder('test@example.com').fill('test@example.com');
  await page.getByPlaceholder('*****').fill('wrongpassword');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();

  await expect(page.getByText('That email or password is incorrect.')).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in$/);
});

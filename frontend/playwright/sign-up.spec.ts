import { test, expect, type Page } from '@playwright/test';

// Supabase isn't reachable in tests, so we answer the sign up call ourselves.
async function mockSignUp(page: Page, status: number, body: object) {
  await page.route('**/auth/v1/signup**', (route) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) }),
  );
}

// A new account with no session, which is what Supabase sends back when it
// still needs the email confirmed.
const unconfirmedUser = {
  user: {
    id: '22222222-2222-2222-2222-222222222222',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'new@example.com',
    app_metadata: {},
    user_metadata: { name: 'New User' },
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  session: null,
};

test('Signing up asks you to confirm your email', async ({ page }) => {
  await mockSignUp(page, 200, unconfirmedUser);
  await page.goto('http://localhost:5173/sign-up');

  await page.getByPlaceholder('Jane Doe').fill('New User');
  await page.getByPlaceholder('test@example.com').fill('new@example.com');
  await page.getByPlaceholder('*****').fill('password1');
  await page.getByRole('button', { name: 'Sign Up', exact: true }).click();

  await expect(page.getByText('Confirm your email')).toBeVisible();
  await expect(page.getByText('new@example.com')).toBeVisible();
});

test('Signing up with an email that is taken shows an error', async ({ page }) => {
  await mockSignUp(page, 400, {
    code: 400,
    error_code: 'user_already_exists',
    msg: 'User already registered',
  });
  await page.goto('http://localhost:5173/sign-up');

  await page.getByPlaceholder('Jane Doe').fill('New User');
  await page.getByPlaceholder('test@example.com').fill('taken@example.com');
  await page.getByPlaceholder('*****').fill('password1');
  await page.getByRole('button', { name: 'Sign Up', exact: true }).click();

  await expect(page.getByText('An account with that email already exists.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign Up', exact: true })).toBeVisible();
});

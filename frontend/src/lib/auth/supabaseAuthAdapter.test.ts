import { expect, test } from 'vitest';
import { toAuthError } from './supabaseAuthAdapter';

test('maps invalid credentials', () => {
  expect(toAuthError({ code: 'invalid_credentials', message: 'whatever' }).code).toBe(
    'invalid-credentials',
  );
});

test('maps a taken email', () => {
  expect(toAuthError({ code: 'email_exists', message: 'whatever' }).code).toBe('email-taken');
});

test('falls back to unknown and keeps the message', () => {
  const error = toAuthError({ message: 'Something unexpected' });

  expect(error.code).toBe('unknown');
  expect(error.message).toBe('Something unexpected');
});

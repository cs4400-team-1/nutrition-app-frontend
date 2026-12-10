import { describe, expect, it } from 'vitest';
import { toAuthError } from './cognitoAuthAdapter';

describe('toAuthError', () => {
  it('maps invalid credentials', () => {
    const err = toAuthError({ name: 'NotAuthorizedException', message: 'Incorrect username or password.' });
    expect(err.code).toBe('invalid-credentials');
  });

  it('maps a taken email', () => {
    const err = toAuthError({ name: 'UsernameExistsException', message: 'User already exists' });
    expect(err.code).toBe('email-taken');
  });

  it('maps unconfirmed email', () => {
    const err = toAuthError({ name: 'UserNotConfirmedException', message: 'User is not confirmed.' });
    expect(err.code).toBe('email-not-confirmed');
  });
});

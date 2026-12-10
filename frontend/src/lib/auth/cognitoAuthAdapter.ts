import { Amplify } from 'aws-amplify';
import {
  confirmSignUp,
  fetchAuthSession,
  fetchUserAttributes,
  getCurrentUser as amplifyGetCurrentUser,
  resendSignUpCode,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  signUp as amplifySignUp,
} from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { AuthError, type AuthPort, type AuthUser, type SignUpOutcome } from './types';

function requireEnv(name: 'VITE_COGNITO_USER_POOL_ID' | 'VITE_COGNITO_CLIENT_ID'): string {
  const value = import.meta.env[name];
  if (!value) {
    throw new Error(`${name} is not set.`);
  }
  return value;
}

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: requireEnv('VITE_COGNITO_USER_POOL_ID'),
      userPoolClientId: requireEnv('VITE_COGNITO_CLIENT_ID'),
    },
  },
});

export function toAuthError(error: unknown): AuthError {
  const err = error as { name?: string; message?: string };
  const name = err?.name ?? '';
  const message = (err?.message ?? 'Authentication failed.').toLowerCase();

  if (name === 'NotAuthorizedException' || name === 'UserNotFoundException') {
    return new AuthError('invalid-credentials', 'That email or password is incorrect.');
  }
  if (name === 'UserNotConfirmedException') {
    return new AuthError(
      'email-not-confirmed',
      'Please confirm your email address before signing in. Check your inbox for the code.',
    );
  }
  if (name === 'UsernameExistsException') {
    return new AuthError('email-taken', 'An account with that email already exists.');
  }
  if (name === 'InvalidPasswordException') {
    return new AuthError(
      'weak-password',
      'Password must be at least 8 characters with uppercase, lowercase, and a number.',
    );
  }
  if (name === 'LimitExceededException' || name === 'TooManyRequestsException') {
    return new AuthError('rate-limited', 'Too many attempts. Please wait a moment and try again.');
  }
  if (message.includes('network') || message.includes('failed to fetch')) {
    return new AuthError('network', 'Could not reach the server. Check your connection and try again.');
  }
  return new AuthError('unknown', err?.message ?? 'Authentication failed.');
}

async function resolveCurrentUser(): Promise<AuthUser | null> {
  try {
    const current = await amplifyGetCurrentUser();
    const attributes = await fetchUserAttributes();
    const name = attributes.name;
    return {
      id: current.userId,
      email: attributes.email ?? current.signInDetails?.loginId ?? '',
      ...(typeof name === 'string' && name.length > 0 ? { name } : {}),
    };
  } catch {
    return null;
  }
}

export const cognitoAuthAdapter: AuthPort = {
  async signUp({ email, password, name }): Promise<SignUpOutcome> {
    try {
      const result = await amplifySignUp({
        username: email,
        password,
        options: {
          userAttributes: {
            email,
            ...(name ? { name } : {}),
          },
        },
      });

      if (result.nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
        return { status: 'needs-email-confirmation', email };
      }

      const user = await resolveCurrentUser();
      if (!user) {
        return { status: 'needs-email-confirmation', email };
      }
      return { status: 'signed-in', user };
    } catch (error) {
      throw toAuthError(error);
    }
  },

  async signIn({ email, password }): Promise<AuthUser> {
    try {
      const result = await amplifySignIn({ username: email, password });
      if (result.nextStep.signInStep === 'CONFIRM_SIGN_UP') {
        throw new AuthError(
          'email-not-confirmed',
          'Please confirm your email address before signing in. Check your inbox for the code.',
        );
      }
      const user = await resolveCurrentUser();
      if (!user) throw new AuthError('unknown', 'Sign-in returned no session.');
      return user;
    } catch (error) {
      if (error instanceof AuthError) throw error;
      throw toAuthError(error);
    }
  },

  async signOut(): Promise<void> {
    try {
      await amplifySignOut();
    } catch (error) {
      throw toAuthError(error);
    }
  },

  async resendConfirmation(email): Promise<void> {
    try {
      await resendSignUpCode({ username: email });
    } catch (error) {
      throw toAuthError(error);
    }
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    return resolveCurrentUser();
  },

  async getAccessToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession();
      return session.tokens?.idToken?.toString() ?? null;
    } catch {
      return null;
    }
  },

  async completeRedirect(): Promise<AuthUser | null> {
    return resolveCurrentUser();
  },

  onAuthChange(listener): () => void {
    const cancel = Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signedIn' || payload.event === 'tokenRefresh') {
        void resolveCurrentUser().then(listener);
      } else if (payload.event === 'signedOut') {
        listener(null);
      }
    });
    return cancel;
  },
};

export async function confirmEmailCode(email: string, code: string): Promise<void> {
  try {
    await confirmSignUp({ username: email, confirmationCode: code });
  } catch (error) {
    throw toAuthError(error);
  }
}

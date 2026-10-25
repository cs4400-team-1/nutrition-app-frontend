// The only file in the frontend that imports supabase-js.
import { createClient, type Session, type SupabaseClient, type User } from '@supabase/supabase-js';
import { AuthError, type AuthPort, type AuthUser, type SignUpOutcome } from './types';

function requireEnv(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY'): string {
  const value = import.meta.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Copy frontend/.env.example to frontend/.env.local and fill it in.`,
    );
  }
  return value;
}

const client: SupabaseClient = createClient(
  requireEnv('VITE_SUPABASE_URL'),
  requireEnv('VITE_SUPABASE_PUBLISHABLE_KEY'),
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  },
);

function confirmationRedirectUrl(): string {
  return `${window.location.origin}/auth/callback`;
}

function toAuthUser(user: User): AuthUser {
  const name = user.user_metadata?.['name'];
  return {
    id: user.id,
    email: user.email ?? '',
    ...(typeof name === 'string' && name.length > 0 ? { name } : {}),
  };
}

// Exported so the tests can check the error messages.
export function toAuthError(error: { message: string; code?: string; status?: number }): AuthError {
  const code = error.code ?? '';
  const message = error.message.toLowerCase();

  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) {
    return new AuthError('invalid-credentials', 'That email or password is incorrect.');
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return new AuthError(
      'email-not-confirmed',
      'Please confirm your email address before signing in. Check your inbox for the link.',
    );
  }
  if (code === 'user_already_exists' || code === 'email_exists' || message.includes('already registered')) {
    return new AuthError('email-taken', 'An account with that email already exists.');
  }
  if (code === 'weak_password' || message.includes('password should be at least')) {
    return new AuthError('weak-password', 'Please choose a longer password (at least 6 characters).');
  }
  if (code.startsWith('over_') || error.status === 429 || message.includes('rate limit')) {
    return new AuthError('rate-limited', 'Too many attempts. Please wait a moment and try again.');
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return new AuthError('network', 'Could not reach the server. Check your connection and try again.');
  }
  return new AuthError('unknown', error.message);
}

export const supabaseAuthAdapter: AuthPort = {
  async signUp({ email, password, name }): Promise<SignUpOutcome> {
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: confirmationRedirectUrl(),
      },
    });

    if (error) throw toAuthError(error);

    // Supabase returns empty identities instead of an error when the email is
    // taken, so sign-up can't be used to discover existing accounts.
    if (data.user && data.user.identities?.length === 0) {
      throw new AuthError('email-taken', 'An account with that email already exists.');
    }

    // No session means a confirmation email was sent.
    if (!data.session) {
      return { status: 'needs-email-confirmation', email };
    }

    return { status: 'signed-in', user: toAuthUser(data.session.user) };
  },

  async signIn({ email, password }): Promise<AuthUser> {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw toAuthError(error);
    if (!data.session) throw new AuthError('unknown', 'Sign-in returned no session.');
    return toAuthUser(data.session.user);
  },

  async signOut(): Promise<void> {
    const { error } = await client.auth.signOut();
    if (error) throw toAuthError(error);
  },

  async resendConfirmation(email): Promise<void> {
    const { error } = await client.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: confirmationRedirectUrl() },
    });
    if (error) throw toAuthError(error);
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    const { data } = await client.auth.getSession();
    return data.session ? toAuthUser(data.session.user) : null;
  },

  async getAccessToken(): Promise<string | null> {
    const { data } = await client.auth.getSession();
    return data.session?.access_token ?? null;
  },

  async completeRedirect(): Promise<AuthUser | null> {
    // Expired or reused links come back as url params rather than an error,
    // and Supabase uses the query or the hash depending on the flow.
    const query = new URLSearchParams(window.location.search);
    const fragment = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const description = query.get('error_description') ?? fragment.get('error_description');

    if (description) {
      throw new AuthError('unknown', description);
    }

    // detectSessionInUrl already exchanged the code when the client was built,
    // so don't call exchangeCodeForSession here.
    const { data, error } = await client.auth.getSession();
    if (error) throw toAuthError(error);
    return data.session ? toAuthUser(data.session.user) : null;
  },

  onAuthChange(listener): () => void {
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      listener(session ? toAuthUser(session.user) : null);
    });
    return () => data.subscription.unsubscribe();
  },
};

export type { Session };

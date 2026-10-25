// Facade: pages depend on AuthPort, not on supabase-js.

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
};

export type SignUpOutcome =
  | { status: 'signed-in'; user: AuthUser }
  | { status: 'needs-email-confirmation'; email: string };

export type AuthErrorCode =
  | 'invalid-credentials'
  | 'email-not-confirmed'
  | 'email-taken'
  | 'weak-password'
  | 'rate-limited'
  | 'network'
  | 'unknown';

export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

export interface AuthPort {
  signUp(params: { email: string; password: string; name: string }): Promise<SignUpOutcome>;
  signIn(params: { email: string; password: string }): Promise<AuthUser>;
  signOut(): Promise<void>;
  resendConfirmation(email: string): Promise<void>;
  getCurrentUser(): Promise<AuthUser | null>;
  getAccessToken(): Promise<string | null>;
  completeRedirect(): Promise<AuthUser | null>;
  /** Returns an unsubscribe function. */
  onAuthChange(listener: (user: AuthUser | null) => void): () => void;
}

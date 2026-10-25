// Adapter: the only backend file that knows tokens come from Supabase.
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';

export interface AuthenticatedUser {
  id: string;
  email: string;
}

export class TokenVerificationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TokenVerificationError';
  }
}

function requireSupabaseUrl(): string {
  const url = process.env.SUPABASE_URL;
  if (!url) {
    throw new Error(
      'SUPABASE_URL is not set. The backend needs it to fetch the JWKS used to ' +
        'verify access tokens. Add it to backend/.env.',
    );
  }
  return url.replace(/\/+$/, '');
}

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

function getJwks(): ReturnType<typeof createRemoteJWKSet> {
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`${requireSupabaseUrl()}/auth/v1/.well-known/jwks.json`));
  }
  return jwks;
}

function readEmail(payload: JWTPayload): string {
  const email = payload['email'];
  if (typeof email !== 'string' || email.length === 0) {
    throw new TokenVerificationError('Token has no email claim');
  }
  return email;
}

export async function verifyAccessToken(token: string): Promise<AuthenticatedUser> {
  let payload: JWTPayload;

  // Keep these outside the try. Both throw if SUPABASE_URL is missing, and the
  // catch below would turn that config error into a misleading 401.
  const issuer = `${requireSupabaseUrl()}/auth/v1`;
  const keys = getJwks();

  try {
    const result = await jwtVerify(token, keys, {
      issuer,
      audience: 'authenticated',
    });
    payload = result.payload;
  } catch (error) {
    throw new TokenVerificationError(
      error instanceof Error ? `Invalid access token: ${error.message}` : 'Invalid access token',
    );
  }

  if (!payload.sub) {
    throw new TokenVerificationError('Token has no subject claim');
  }

  return { id: payload.sub, email: readEmail(payload) };
}

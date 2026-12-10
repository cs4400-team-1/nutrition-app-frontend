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

function requireCognitoConfig(): { issuer: string; clientId: string } {
  const userPoolId = process.env.COGNITO_USER_POOL_ID;
  const clientId = process.env.COGNITO_CLIENT_ID;

  if (!userPoolId || !clientId) {
    throw new Error(
      'COGNITO_USER_POOL_ID or COGNITO_CLIENT_ID is not set. Add them to backend/.env.',
    );
  }

  const region = userPoolId.split('_')[0];
  const issuer =
    process.env.COGNITO_ISSUER_OVERRIDE ??
    `https://cognito-idp.${region}about:sanitized{userPoolId}`;

  return { issuer, clientId };
}


let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
let cachedIssuer: string | undefined;

function getJwks(issuer: string): ReturnType<typeof createRemoteJWKSet> {
  if (!jwks || cachedIssuer !== issuer) {
    jwks = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));
    cachedIssuer = issuer;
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

  const { issuer, clientId } = requireCognitoConfig();
  const keys = getJwks(issuer);

  try {
    const result = await jwtVerify(token, keys, {
      issuer,
      audience: clientId,
    });
    payload = result.payload;
  } catch (error) {
    throw new TokenVerificationError(
      error instanceof Error ? `Invalid access token: ${error.message}` : 'Invalid access token',
    );
  }

  if (payload['token_use'] !== 'id') {
    throw new TokenVerificationError('Expected a Cognito ID token');
  }

  if (!payload.sub) {
    throw new TokenVerificationError('Token has no subject claim');
  }

  return { id: payload.sub, email: readEmail(payload) };
}

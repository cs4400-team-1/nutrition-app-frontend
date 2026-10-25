import type { NextFunction, Request, Response } from 'express';
import { TokenVerificationError, verifyAccessToken, type AuthenticatedUser } from './tokenVerifier';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

function readBearerToken(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return undefined;
  return token;
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = readBearerToken(req.headers.authorization);

  if (!token) {
    res.status(401).json({ error: 'Missing bearer token' });
    return;
  }

  try {
    req.user = await verifyAccessToken(token);
    next();
  } catch (error) {
    if (error instanceof TokenVerificationError) {
      res.status(401).json({ error: 'Invalid or expired session' });
      return;
    }
    // Our fault, not a bad credential, so let it become a 500.
    next(error);
  }
}

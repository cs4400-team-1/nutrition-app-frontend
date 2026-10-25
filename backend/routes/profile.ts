import express, { type Request, type Response } from 'express';
import type { PrismaClient } from '../generated/prisma/client';
import { requireAuth } from '../auth/requireAuth';

// Passed in instead of imported so the tests can use a fake database.
export type ProfileStore = Pick<PrismaClient, 'user'>;

const MAX_NAME_LENGTH = 100;
const UNIQUE_VIOLATION = 'P2002';

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === UNIQUE_VIOLATION
  );
}

function resolveName(supplied: unknown, email: string): string {
  if (typeof supplied === 'string' && supplied.trim().length > 0) {
    return supplied.trim().slice(0, MAX_NAME_LENGTH);
  }
  return email.split('@')[0] ?? 'New user';
}

export function createProfileRouter(prisma: ProfileStore): express.Router {
  const profileRouter = express.Router();

  // An upsert, not a create, because the client also calls this on sign-in to
  // repair a sign-up whose profile call never landed.
  profileRouter.post('/api/profile', requireAuth, async (req: Request, res: Response) => {
    // From the token, never the body, or any valid token could overwrite someone
    // else's profile.
    const { id, email } = req.user!;
    const name = resolveName((req.body as { name?: unknown } | undefined)?.name, email);

    try {
      const profile = await prisma.user.upsert({
        where: { id },
        // Empty so we don't overwrite a name the user has since changed.
        update: {},
        create: { id, email, name },
        select: { id: true, email: true, name: true, createdAt: true, active: true },
      });

      res.status(200).json(profile);
    } catch (error) {
      if (isUniqueViolation(error)) {
        // Two calls raced to insert. The profile exists either way, so read it.
        const existing = await prisma.user.findUnique({
          where: { id },
          select: { id: true, email: true, name: true, createdAt: true, active: true },
        });

        if (existing) {
          res.status(200).json(existing);
          return;
        }

        res.status(409).json({ error: 'That email is already associated with another account' });
        return;
      }

      console.error('Failed to upsert profile', error);
      res.status(500).json({ error: 'Could not create profile' });
    }
  });

  profileRouter.get('/api/profile', requireAuth, async (req: Request, res: Response) => {
    const { id } = req.user!;

    try {
      const profile = await prisma.user.findUnique({
        where: { id },
        select: { id: true, email: true, name: true, createdAt: true, active: true },
      });

      if (!profile) {
        res.status(404).json({ error: 'No profile for this account' });
        return;
      }

      res.status(200).json(profile);
    } catch (error) {
      console.error('Failed to load profile', error);
      res.status(500).json({ error: 'Could not load profile' });
    }
  });

  return profileRouter;
}

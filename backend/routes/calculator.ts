import express, { Request, Response, NextFunction } from 'express';
import type { PrismaClient } from '../generated/prisma/client';
export type ProfileStore = Pick<PrismaClient, 'user'>;

export function createProfileRouter(prisma: ProfileStore): express.Router {
    const router = express.Router();

    router.get("/api/calculator", async (req, res) => {
        
    });

    return router;
}


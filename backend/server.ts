import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { prisma } from './db/connection';
import { createProfileRouter } from './routes/profile';
import { createProcessRecipeRouter } from './routes/process-recipe';
import { openrouter } from './openrouter';

const app = express();
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // for auth cookies

app.use(createProfileRouter(prisma));
app.use(createProcessRecipeRouter(prisma, openrouter));

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled error', error);
    res.status(500).json({ error: 'Internal server error' });
});


if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

export default app;

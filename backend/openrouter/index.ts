import 'dotenv/config';
import { OpenRouter } from '@openrouter/sdk';

const apiKey = process.env.OPENROUTER_API_KEY;

if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not defined. Check your .env configuration.');
}

export const openrouter = new OpenRouter({ apiKey });

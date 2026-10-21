import 'dotenv/config';
import { OpenRouter } from '@openrouter/sdk';

const apiKey = process.env.OPENROUTER_API_KEY;

if(!apiKey) {
 throw new Error('OPENROUTER_API_KEY is not defined. Check your .env configuration.');
}

const client = new OpenRouter({
    apiKey: apiKey,
});

async function main() {
    const completion = await client.chat.send({
        chatRequest: {
            model: "nvidia/nemotron-3.5-lightning:free",
            messages: [
                {
                    role: 'user',
                    content: 'What is the reciepe for gulten free sugar cookies? Please display the ingedients in grams according to the USDA standards.'
                },
            ],
        },
    });

    if (completion instanceof ReadableStream) {
        throw new Error('Expected a non-streaming response');
    }

    console.log(completion.choices[0]?.message.content);
}

main().catch(console.error);
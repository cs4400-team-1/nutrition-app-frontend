import 'dotenv/config';
import { OpenRouter } from '@openrouter/sdk';

const apiKey = process.env.OPENROUTER_API_KEY;

if(!apiKey) {
 throw new Error('OPENROUTER_API_KEY is not defined. Check your .env configuration.');
}

const client = new OpenRouter({
    apiKey: apiKey,
});

// The Ingredients in the current list are a placeholder. 
const ingedientList: string[] = [
    " 2 3/4 cups all-purpose flour",
    "1 teaspoon baking soad",
    "1/2 teaspoon baking powder",
    "1 cup butter, softened",
    "1 1/2 cups white sugar",
    "1 large egg",
    "1 teaspoon vanilla extract"
];

var messageContect = `Please display the ingedients in grams according to the USDA standards. 
    Ingredients:\n ${ingedientList.join("\n")}`;

async function main() {
    const completion = await client.chat.send({
        chatRequest: {
            model: "nvidia/nemotron-3.5-lightning:free",
            messages: [
                {
                    role: 'user',
                    content: messageContect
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
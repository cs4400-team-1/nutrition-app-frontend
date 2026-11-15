import { OpenRouter } from "@openrouter/sdk";
import { prisma } from "../db/connection";
import dotenv from "dotenv";
import { EMBEDDING_DIMENSIONS, EMBEDDING_MODEL } from "../lib/utils";

async function main() {
  dotenv.config();

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OPENROUTER_API_KEY is not defined. Check your .env configuration.",
    );
  }

  const client = new OpenRouter({
    apiKey: apiKey,
  });

  const unembedded_foods = await prisma.$queryRaw<
    {
      fdc_id: number;
      description: string;
    }[]
  >`SELECT fdc_id, description FROM food WHERE embedding IS NULL AND description IS NOT NULL`;

  console.log(`About to embed ${unembedded_foods.length} foods...`);

  for (const batch of chunk(unembedded_foods, 32)) {
    const embeddings = new Map<number, number[]>();
    const result = await client.embeddings.generate({
      requestBody: {
        model: EMBEDDING_MODEL,
        input: batch.map((food) => food.description),
        dimensions: EMBEDDING_DIMENSIONS,
        encodingFormat: "float",
      },
    });

    if (typeof result === "string") {
      console.error("Unexpected response type!");
      continue;
    } else {
      for (const [i, item] of result.data.entries()) {
        const food = batch[item.index ?? i];

        if (food && item.embedding !== undefined) {
          const isCorrectDimension =
            item.embedding.length === EMBEDDING_DIMENSIONS;

          if (Array.isArray(item.embedding) && isCorrectDimension) {
            embeddings.set(food.fdc_id, item.embedding);
          }
        }
      }
    }

    console.log(`Generated embedding for ${embeddings.size} values.`);

    let saved = 0;
    for (const [fdcId, embedding] of embeddings) {
      const vector = JSON.stringify(embedding);
      try {
        const count = await prisma.$executeRaw`
        UPDATE food
        SET embedding = ${vector}::vector
        WHERE fdc_id = ${fdcId} AND embedding IS NULL
      `;

        console.log(`Saved embedding for food ${fdcId}`);

        saved += count;
      } catch (err) {
        console.error(err);
      }
    }

    console.log(`Saved ${saved} embeddings.`);
  }
}

export function chunk<T>(items: readonly T[], size: number): T[][] {
  const batches: T[][] = [];

  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }

  return batches;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

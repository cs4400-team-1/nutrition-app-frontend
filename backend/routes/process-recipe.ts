import express from "express";
import * as cheerio from "cheerio";
import { z } from "zod";
import { extractRecipe as extractRecipeFromJsonLd } from "../lib/extractRecipe";
import { OpenRouter } from "@openrouter/sdk";
import {
  chunkArray,
  EMBEDDING_DIMENSIONS,
  EMBEDDING_MODEL,
} from "../lib/utils";
import { ApiError } from "../lib/errors";
import { PrismaClient } from "../generated/prisma/client";

const EMBEDDING_BATCH_SIZE = 32;

type FoodMatch = {
  fdc_id: number;
  description: string | null;
  similarity: number;
};

const EmbeddingsSchema = z.object({
  data: z.array(
    z.object({
      index: z.number().int().nonnegative(),
      embedding: z
        .array(z.number().finite())
        .length(EMBEDDING_DIMENSIONS)
        .refine((values) => values.some((value) => value !== 0)),
    }),
  ),
});

export function createProcessRecipeRouter(
  prisma: PrismaClient,
  openRouter: OpenRouter,
) {
  const router = express.Router();

  router.post("/api/process-recipe", async (req, res) => {
    try {
      const requestData = parseBody(req.body);

      const body = await fetchRequestedWebsite(requestData.url);

      const jsonLd = extractJsonLdFromWebsiteBody(body);

      const recipe = extractRecipeFromJsonLd(jsonLd);

      if (!recipe) {
        throw new ApiError(
          "No supported Recipe found in the website's JSON-LD",
        );
      }

      if (recipe.recipeIngredient.length === 0) {
        throw new ApiError("Recipe had no ingredients!");
      }

      const embeddedIngredients = await embedIngredients(
        openRouter,
        recipe.recipeIngredient,
      );

      const candidates = await lookupEmbeddedIngredientCandidates(
        prisma,
        embeddedIngredients,
      );

      res.status(200).json(candidates);
    } catch (err) {
      if (err instanceof ApiError) {
        res
          .status(err.statusCode)
          .json({ error: `${err.name}: ${err.message}` });
      } else {
        res.status(500).json({ error: "An unknown error occurred" });
      }
    }
  });

  return router;
}

const ProcessRecipeSchema = z.object({
  url: z.url(),
});

async function embedIngredients(openRouter: OpenRouter, ingredients: string[]) {
  async function embedIngredientsBatch(ingredients: string[]) {
    const result = await openRouter.embeddings.generate({
      requestBody: {
        model: EMBEDDING_MODEL,
        input: ingredients,
        dimensions: EMBEDDING_DIMENSIONS,
        encodingFormat: "float",
      },
    });

    const parsedEmbeddings = EmbeddingsSchema.safeParse(result);
    if (!parsedEmbeddings.success) {
      throw new ApiError(
        "OpenRouter returned invalid ingredient embeddings",
        502,
      );
    }

    const embeddings = new Map(
      parsedEmbeddings.data.data.map((item) => [item.index, item.embedding]),
    );

    const embeddedIngredients = ingredients.map((ingredient, i) => {
      const embedding = embeddings.get(i);
      if (!embedding)
        throw new ApiError("OpenRouter returned incomplete embeddings", 502);

      return {
        ingredient,
        embedding,
      };
    });

    return embeddedIngredients;
  }

  const embeddedIngredients = [];
  for (const batch of chunkArray(ingredients, EMBEDDING_BATCH_SIZE)) {
    const embeddingBatch = await embedIngredientsBatch(batch);
    for (const embeddedIngredient of embeddingBatch) {
      embeddedIngredients.push(embeddedIngredient);
    }
  }

  return embeddedIngredients;
}

async function lookupEmbeddedIngredientCandidates(
  prisma: PrismaClient,
  embeddedIngredients: { ingredient: string; embedding: number[] }[],
) {
  const candidates = [];
  for (const { ingredient, embedding } of embeddedIngredients) {
    const vector = JSON.stringify(embedding);
    const matches = await prisma.$queryRaw<FoodMatch[]>`
        SELECT fdc_id, description,
                1 - (embedding <=> ${vector}::vector) AS similarity
        FROM food
        WHERE embedding IS NOT NULL
        ORDER BY embedding <=> ${vector}::vector
        LIMIT 5
      `;
    candidates.push({ ingredient, embedding, candidates: matches });
  }

  return candidates;
}

function parseBody(body: unknown) {
  const parsed = ProcessRecipeSchema.safeParse(body);

  if (!parsed.success) {
    throw new ApiError(
      `Invalid request body:\n${z.prettifyError(parsed.error)}`,
      422,
    );
  }

  return parsed.data;
}

async function fetchRequestedWebsite(url: string) {
  const websiteResponse = await fetch(url);

  if (!websiteResponse.ok) {
    throw new ApiError("Website fetch returned non-success response code");
  }

  return await websiteResponse.text();
}

function extractJsonLdFromWebsiteBody(body: string) {
  const $ = cheerio.load(body);

  return $('script[type="application/ld+json"]')
    .toArray()
    .map((it) => {
      try {
        const text = $(it).html();
        return JSON.parse(text ?? "");
      } catch {
        return "";
      }
    })
    .filter((it) => it !== "");
}

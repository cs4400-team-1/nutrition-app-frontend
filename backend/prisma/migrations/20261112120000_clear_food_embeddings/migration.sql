-- Clear existing embeddings so they can be regenerated.
UPDATE "food"
SET "embedding" = NULL
WHERE "embedding" IS NOT NULL;

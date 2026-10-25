CREATE EXTENSION IF NOT EXISTS vector;

ALTER TABLE food
ADD COLUMN embedding vector(1024);

CREATE INDEX food_embedding_hnsw_idx
ON food
USING hnsw (embedding vector_cosine_ops);

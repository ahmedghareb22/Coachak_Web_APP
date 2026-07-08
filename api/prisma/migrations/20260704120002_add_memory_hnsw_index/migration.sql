CREATE INDEX idx_ai_memory_embedding_hnsw ON ai_memory USING hnsw (embedding vector_cosine_ops);

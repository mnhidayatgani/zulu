-- ============================================================================
-- Fix: Make embedding optional for chat_memories
-- ============================================================================
-- This allows memories to be created without embeddings when OpenAI quota
-- is exceeded or when using alternative embedding providers
-- ============================================================================

-- Drop the constraint that requires embedding to be NOT NULL
ALTER TABLE public.chat_memories 
DROP CONSTRAINT IF EXISTS valid_embedding;

-- Optional: Add a partial index for memories WITH embeddings
-- This maintains performance for semantic search while allowing NULL embeddings
CREATE INDEX IF NOT EXISTS idx_chat_memories_embedding_not_null
ON public.chat_memories USING ivfflat (embedding vector_cosine_ops)
WHERE embedding IS NOT NULL;

-- Comment explaining the change
COMMENT ON COLUMN public.chat_memories.embedding IS 
'Vector embedding for semantic search. NULL is allowed when embedding generation fails (e.g., API quota exceeded). Semantic search features require non-NULL embeddings.';

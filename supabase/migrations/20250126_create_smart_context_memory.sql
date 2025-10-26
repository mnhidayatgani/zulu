-- ============================================================================
-- Supabase Database Migration: Smart Context Memory System
-- ============================================================================
-- 
-- Creates vector-based memory system for intelligent context injection
-- Uses pgvector extension for semantic similarity search
-- Enables auto-injection of relevant memories into chat conversations
--
-- Execute this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================================

-- ============================================================================
-- Enable pgvector Extension
-- ============================================================================
-- Required for vector similarity search
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================================================
-- Enum: memory_type
-- ============================================================================
-- Defines different types of memories that can be stored
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE memory_type AS ENUM (
    'conversation',  -- Extracted from chat history
    'fact',          -- User-saved or LLM-extracted facts
    'preference',    -- User preferences and settings
    'goal',          -- User goals and objectives
    'insight'        -- Important insights or learnings
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- Table: chat_memories
-- ============================================================================
-- Stores semantic memories with vector embeddings for similarity search
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.chat_memories (
  -- Primary Key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Ownership
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  chat_id UUID REFERENCES public.chats(id) ON DELETE SET NULL,
  
  -- Memory Content
  content TEXT NOT NULL,
  summary TEXT, -- Optional short summary for quick reference
  
  -- Vector Embedding (1536 dimensions for text-embedding-3-small)
  embedding vector(1536),
  
  -- Classification
  memory_type memory_type NOT NULL DEFAULT 'conversation',
  importance INTEGER DEFAULT 5 CHECK (importance >= 1 AND importance <= 10),
  
  -- Metadata
  metadata JSONB DEFAULT '{}'::jsonb,
  tags TEXT[] DEFAULT '{}',
  
  -- Context
  original_message_id INTEGER, -- Reference to messages table if applicable
  created_from VARCHAR(50) DEFAULT 'manual', -- 'manual', 'auto', 'extraction'
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Access count for analytics
  access_count INTEGER DEFAULT 0,
  
  -- Constraints
  CONSTRAINT valid_content_length CHECK (char_length(content) >= 10),
  CONSTRAINT valid_embedding CHECK (embedding IS NOT NULL)
);

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

-- User memories lookup
CREATE INDEX IF NOT EXISTS idx_chat_memories_user_id 
  ON public.chat_memories(user_id);

-- Chat-specific memories
CREATE INDEX IF NOT EXISTS idx_chat_memories_chat_id 
  ON public.chat_memories(chat_id) 
  WHERE chat_id IS NOT NULL;

-- Memory type filtering
CREATE INDEX IF NOT EXISTS idx_chat_memories_type 
  ON public.chat_memories(memory_type);

-- Importance ranking
CREATE INDEX IF NOT EXISTS idx_chat_memories_importance 
  ON public.chat_memories(importance DESC);

-- Recent memories
CREATE INDEX IF NOT EXISTS idx_chat_memories_created_at 
  ON public.chat_memories(created_at DESC);

-- Vector similarity search (IVFFlat index for performance)
-- Using cosine distance for similarity
CREATE INDEX IF NOT EXISTS idx_chat_memories_embedding 
  ON public.chat_memories 
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Composite index for user + type queries
CREATE INDEX IF NOT EXISTS idx_chat_memories_user_type 
  ON public.chat_memories(user_id, memory_type);

-- Tag search (GIN index for array operations)
CREATE INDEX IF NOT EXISTS idx_chat_memories_tags 
  ON public.chat_memories USING GIN(tags);

-- ============================================================================
-- Table: memory_context_injections
-- ============================================================================
-- Tracks when and which memories were injected into conversations
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.memory_context_injections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- References
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  memory_ids UUID[] NOT NULL, -- Array of injected memory IDs
  
  -- Context
  trigger_message TEXT NOT NULL, -- The user message that triggered injection
  similarity_scores FLOAT[] DEFAULT '{}', -- Similarity scores for each memory
  
  -- Metadata
  injected_at TIMESTAMPTZ DEFAULT NOW(),
  was_helpful BOOLEAN, -- Optional user feedback
  
  CONSTRAINT valid_memory_ids CHECK (array_length(memory_ids, 1) > 0)
);

-- Index for injection history
CREATE INDEX IF NOT EXISTS idx_memory_injections_user_id 
  ON public.memory_context_injections(user_id);

CREATE INDEX IF NOT EXISTS idx_memory_injections_chat_id 
  ON public.memory_context_injections(chat_id);

-- ============================================================================
-- Function: update_memory_timestamp
-- ============================================================================
-- Automatically updates updated_at timestamp on memory updates
-- ============================================================================

CREATE OR REPLACE FUNCTION update_memory_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-updating timestamps
DROP TRIGGER IF EXISTS trigger_update_memory_timestamp ON public.chat_memories;
CREATE TRIGGER trigger_update_memory_timestamp
  BEFORE UPDATE ON public.chat_memories
  FOR EACH ROW
  EXECUTE FUNCTION update_memory_timestamp();

-- ============================================================================
-- Function: increment_memory_access
-- ============================================================================
-- Increments access count and updates last_accessed_at
-- ============================================================================

CREATE OR REPLACE FUNCTION increment_memory_access(memory_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.chat_memories
  SET 
    access_count = access_count + 1,
    last_accessed_at = NOW()
  WHERE id = memory_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Function: search_similar_memories
-- ============================================================================
-- Searches for semantically similar memories using vector similarity
-- Returns top K most similar memories above similarity threshold
-- ============================================================================

CREATE OR REPLACE FUNCTION search_similar_memories(
  query_embedding vector(1536),
  query_user_id UUID,
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 5,
  filter_type memory_type DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  summary TEXT,
  memory_type memory_type,
  importance INTEGER,
  similarity FLOAT,
  metadata JSONB,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cm.id,
    cm.content,
    cm.summary,
    cm.memory_type,
    cm.importance,
    1 - (cm.embedding <=> query_embedding) AS similarity,
    cm.metadata,
    cm.created_at
  FROM public.chat_memories cm
  WHERE 
    cm.user_id = query_user_id
    AND (filter_type IS NULL OR cm.memory_type = filter_type)
    AND (1 - (cm.embedding <=> query_embedding)) > match_threshold
  ORDER BY 
    cm.embedding <=> query_embedding,
    cm.importance DESC,
    cm.created_at DESC
  LIMIT match_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Function: get_memory_stats
-- ============================================================================
-- Returns statistics about user's memories
-- ============================================================================

CREATE OR REPLACE FUNCTION get_memory_stats(query_user_id UUID)
RETURNS TABLE (
  total_memories BIGINT,
  by_type JSONB,
  avg_importance FLOAT,
  total_access_count BIGINT,
  most_accessed_memory JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) AS total_memories,
    jsonb_object_agg(
      memory_type::text, 
      count
    ) AS by_type,
    AVG(importance)::FLOAT AS avg_importance,
    SUM(access_count) AS total_access_count,
    (
      SELECT jsonb_build_object(
        'id', id,
        'content', substring(content, 1, 100),
        'access_count', access_count
      )
      FROM public.chat_memories
      WHERE user_id = query_user_id
      ORDER BY access_count DESC
      LIMIT 1
    ) AS most_accessed_memory
  FROM (
    SELECT 
      memory_type,
      COUNT(*) as count,
      AVG(importance) as importance,
      SUM(access_count) as access_count
    FROM public.chat_memories
    WHERE user_id = query_user_id
    GROUP BY memory_type
  ) subquery;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================

-- Enable RLS
ALTER TABLE public.chat_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_context_injections ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own memories
CREATE POLICY chat_memories_select_policy ON public.chat_memories
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own memories
CREATE POLICY chat_memories_insert_policy ON public.chat_memories
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own memories
CREATE POLICY chat_memories_update_policy ON public.chat_memories
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own memories
CREATE POLICY chat_memories_delete_policy ON public.chat_memories
  FOR DELETE
  USING (auth.uid() = user_id);

-- Policies for memory_context_injections (same pattern)
CREATE POLICY memory_injections_select_policy ON public.memory_context_injections
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY memory_injections_insert_policy ON public.memory_context_injections
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- Comments for Documentation
-- ============================================================================

COMMENT ON TABLE public.chat_memories IS 
  'Stores semantic memories with vector embeddings for intelligent context injection';

COMMENT ON COLUMN public.chat_memories.embedding IS 
  'Vector embedding (1536 dims) from OpenAI text-embedding-3-small model';

COMMENT ON COLUMN public.chat_memories.importance IS 
  'Importance score (1-10) for ranking relevance of memories';

COMMENT ON FUNCTION search_similar_memories IS 
  'Searches for semantically similar memories using cosine similarity';

-- ============================================================================
-- Migration Complete
-- ============================================================================
-- Next steps:
-- 1. Verify pgvector extension is enabled
-- 2. Test vector similarity search with sample data
-- 3. Implement embedding generation API endpoint
-- 4. Build context injection logic in chat API
-- ============================================================================

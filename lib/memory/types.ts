// ============================================================================
// Smart Context Memory - TypeScript Types
// ============================================================================

export type MemoryType =
  | "conversation"
  | "fact"
  | "preference"
  | "goal"
  | "insight"

export interface ChatMemory {
  id: string
  user_id: string
  chat_id: string | null
  content: string
  summary: string | null
  embedding: number[] | null
  memory_type: MemoryType
  importance: number // 1-10
  metadata: Record<string, any>
  tags: string[]
  original_message_id: number | null
  created_from: "manual" | "auto" | "extraction"
  created_at: string
  updated_at: string
  last_accessed_at: string
  access_count: number
}

export interface MemoryContextInjection {
  id: string
  user_id: string
  chat_id: string
  memory_ids: string[]
  trigger_message: string
  similarity_scores: number[]
  injected_at: string
  was_helpful: boolean | null
}

export interface SimilarMemory {
  id: string
  content: string
  summary: string | null
  memory_type: MemoryType
  importance: number
  similarity: number
  metadata: Record<string, any>
  created_at: string
}

export interface MemoryStats {
  total_memories: number
  by_type: Record<MemoryType, number>
  avg_importance: number
  total_access_count: number
  most_accessed_memory: {
    id: string
    content: string
    access_count: number
  } | null
}

export interface CreateMemoryInput {
  content: string
  summary?: string
  memory_type?: MemoryType
  importance?: number
  metadata?: Record<string, any>
  tags?: string[]
  chat_id?: string
}

export interface SearchMemoriesInput {
  query: string
  threshold?: number
  limit?: number
  filter_type?: MemoryType
}

export interface EmbeddingResponse {
  embedding: number[]
  model: string
  usage: {
    prompt_tokens: number
    total_tokens: number
  }
}

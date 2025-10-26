import type { SearchMemoriesInput, SimilarMemory } from "@/lib/memory/types"
import {
  deduplicateMemories,
  formatMemoriesForContext,
  rankMemories,
} from "@/lib/memory/utils"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

/**
 * POST /api/memory/search
 * Searches for similar memories using vector similarity
 */
export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 500 }
      )
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const input: SearchMemoriesInput = await req.json()

    if (!input.query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 })
    }

    // Generate embedding for the query
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: input.query,
      dimensions: 1536,
    })

    const queryEmbedding = embeddingResponse.data[0].embedding

    // Call Supabase function to search similar memories
    const { data: rawMemories, error } = await supabase.rpc(
      "search_similar_memories",
      {
        query_embedding: JSON.stringify(queryEmbedding),
        query_user_id: user.id,
        match_threshold: input.threshold || 0.7,
        match_count: input.limit || 5,
        filter_type: input.filter_type || undefined,
      }
    )

    if (error) {
      console.error("Error searching memories:", error)
      return NextResponse.json(
        { error: "Failed to search memories" },
        { status: 500 }
      )
    }

    // Process results
    let memories = rawMemories as SimilarMemory[]

    // Deduplicate similar content
    memories = deduplicateMemories(memories)

    // Rank by combined similarity and importance
    memories = rankMemories(memories)

    // Format for context injection
    const contextText = formatMemoriesForContext(memories)

    return NextResponse.json({
      memories,
      context_text: contextText,
      count: memories.length,
      query_embedding_stats: {
        model: "text-embedding-3-small",
        dimensions: 1536,
        usage: embeddingResponse.usage,
      },
    })
  } catch (error: any) {
    console.error("Error in POST /api/memory/search:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

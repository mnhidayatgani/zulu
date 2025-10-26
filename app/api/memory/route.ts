import type {
  ChatMemory,
  CreateMemoryInput,
  EmbeddingResponse,
} from "@/lib/memory/types"
import { generateMemorySummary } from "@/lib/memory/utils"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import OpenAI from "openai"

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

/**
 * GET /api/memory
 * Retrieves user's memories with optional filtering
 */
export async function GET(req: Request) {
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

    const { searchParams } = new URL(req.url)
    const memory_type = searchParams.get("type")
    const limit = parseInt(searchParams.get("limit") || "50")
    const chat_id = searchParams.get("chat_id")

    let query = supabase
      .from("chat_memories")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (memory_type) {
      query = query.eq("memory_type", memory_type as any)
    }

    if (chat_id) {
      query = query.eq("chat_id", chat_id)
    }

    const { data: memories, error } = await query

    if (error) {
      console.error("Error fetching memories:", error)
      return NextResponse.json(
        { error: "Failed to fetch memories" },
        { status: 500 }
      )
    }

    return NextResponse.json({ memories })
  } catch (error) {
    console.error("Error in GET /api/memory:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/memory
 * Creates a new memory with embedding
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

    const input: CreateMemoryInput = await req.json()

    // Validate input
    if (!input.content || input.content.length < 10) {
      return NextResponse.json(
        { error: "Content must be at least 10 characters" },
        { status: 400 }
      )
    }

    // Generate embedding using OpenAI (with fallback)
    let embedding: number[] | null = null
    let embeddingStats: any = null

    try {
      const embeddingResponse = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: input.content,
        dimensions: 1536,
      })

      embedding = embeddingResponse.data[0].embedding
      embeddingStats = {
        model: "text-embedding-3-small",
        dimensions: 1536,
        usage: embeddingResponse.usage,
      }
    } catch (embeddingError: any) {
      console.warn(
        "Failed to generate embedding, creating memory without it:",
        embeddingError.message
      )
      // Continue without embedding - semantic search won't work but manual memories still saved
    }

    // Auto-generate summary if not provided
    const summary = input.summary || generateMemorySummary(input.content)

    // Insert memory into database
    const { data: memory, error } = await supabase
      .from("chat_memories")
      .insert({
        user_id: user.id,
        content: input.content,
        summary,
        embedding: embedding ? JSON.stringify(embedding) : null,
        memory_type: input.memory_type || "conversation",
        importance: input.importance || 5,
        metadata: input.metadata || {},
        tags: input.tags || [],
        chat_id: input.chat_id || null,
        created_from: "manual",
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating memory:", error)
      return NextResponse.json(
        { error: "Failed to create memory" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      memory,
      embedding_stats: embeddingStats || {
        status: "skipped",
        reason: "quota_exceeded",
      },
      warning: embedding
        ? null
        : "Memory created without embedding - semantic search unavailable",
    })
  } catch (error: any) {
    console.error("Error in POST /api/memory:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/memory
 * Updates an existing memory
 */
export async function PATCH(req: Request) {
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

    const { id, ...updates } = await req.json()

    if (!id) {
      return NextResponse.json(
        { error: "Memory ID is required" },
        { status: 400 }
      )
    }

    // If content is updated, regenerate embedding
    let embeddingUpdate = {}
    if (updates.content) {
      const embeddingResponse = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: updates.content,
        dimensions: 1536,
      })
      embeddingUpdate = { embedding: embeddingResponse.data[0].embedding }
    }

    const { data: memory, error } = await supabase
      .from("chat_memories")
      .update({
        ...updates,
        ...embeddingUpdate,
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) {
      console.error("Error updating memory:", error)
      return NextResponse.json(
        { error: "Failed to update memory" },
        { status: 500 }
      )
    }

    return NextResponse.json({ memory })
  } catch (error: any) {
    console.error("Error in PATCH /api/memory:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/memory
 * Deletes a memory
 */
export async function DELETE(req: Request) {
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

    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { error: "Memory ID is required" },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from("chat_memories")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      console.error("Error deleting memory:", error)
      return NextResponse.json(
        { error: "Failed to delete memory" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in DELETE /api/memory:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

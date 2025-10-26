// ============================================================================
// Smart Context Memory - Utilities
// ============================================================================

import type { ChatMemory, MemoryType, SimilarMemory } from "./types"

/**
 * Formats memories for injection into system prompt
 */
export function formatMemoriesForContext(memories: SimilarMemory[]): string {
  if (memories.length === 0) return ""

  const formattedMemories = memories
    .map((memory, index) => {
      const typeLabel = getMemoryTypeLabel(memory.memory_type)
      const similarityPercent = Math.round(memory.similarity * 100)

      return `${index + 1}. [${typeLabel}, ${similarityPercent}% relevant] ${memory.content}`
    })
    .join("\n\n")

  return `

## Relevant Context from Your Memory

The following information from previous conversations may be relevant:

${formattedMemories}

Use this context to provide more personalized and contextual responses.
`
}

/**
 * Gets human-readable label for memory type
 */
export function getMemoryTypeLabel(type: MemoryType): string {
  const labels: Record<MemoryType, string> = {
    conversation: "Past Conversation",
    fact: "Fact",
    preference: "Preference",
    goal: "Goal",
    insight: "Insight",
  }
  return labels[type] || type
}

/**
 * Calculates importance score based on various factors
 */
export function calculateImportance(params: {
  messageLength: number
  hasUserQuestion: boolean
  hasCodeBlock: boolean
  hasImportantKeywords: boolean
  userRating?: number
}): number {
  let score = 5 // Base score

  // Length indicates detail
  if (params.messageLength > 500) score += 1
  if (params.messageLength > 1000) score += 1

  // Questions often contain important context
  if (params.hasUserQuestion) score += 1

  // Code and technical content is often important
  if (params.hasCodeBlock) score += 1

  // Important keywords (user-defined or LLM-detected)
  if (params.hasImportantKeywords) score += 2

  // User rating if available
  if (params.userRating) {
    score = Math.max(score, params.userRating)
  }

  // Clamp to 1-10 range
  return Math.max(1, Math.min(10, score))
}

/**
 * Extracts potential facts from conversation content
 */
export function extractPotentialFacts(content: string): string[] {
  const facts: string[] = []
  const patterns = [
    /my name is (\w+)/i,
    /i (work|live|study) (at|in) ([^.!?]+)/i,
    /i (am|'m) (a|an) ([^.!?]+)/i,
    /i (like|love|prefer|enjoy) ([^.!?]+)/i,
    /i (don't like|hate|dislike) ([^.!?]+)/i,
  ]

  patterns.forEach((pattern) => {
    const match = content.match(pattern)
    if (match) {
      facts.push(match[0])
    }
  })

  return facts
}

/**
 * Determines if a message should be stored as a memory
 */
export function shouldStoreAsMemory(params: {
  content: string
  role: "user" | "assistant"
  hasImportantInfo: boolean
}): boolean {
  // Don't store very short messages
  if (params.content.length < 20) return false

  // Don't store simple greetings
  const greetings = /^(hi|hello|hey|good morning|good afternoon)\s*$/i
  if (greetings.test(params.content.trim())) return false

  // Store if has important info
  if (params.hasImportantInfo) return true

  // Store substantial user messages
  if (params.role === "user" && params.content.length > 100) return true

  // Store detailed assistant responses
  if (params.role === "assistant" && params.content.length > 300) return true

  return false
}

/**
 * Generates a summary of memory content (first 100 chars or first sentence)
 */
export function generateMemorySummary(content: string): string {
  // Try to get first sentence
  const firstSentence = content.match(/^[^.!?]+[.!?]/)
  if (firstSentence && firstSentence[0].length <= 150) {
    return firstSentence[0].trim()
  }

  // Otherwise truncate at 100 chars
  if (content.length <= 100) {
    return content.trim()
  }

  return content.substring(0, 100).trim() + "..."
}

/**
 * Filters out low-quality or duplicate memories
 */
export function deduplicateMemories(
  memories: SimilarMemory[]
): SimilarMemory[] {
  const seen = new Set<string>()
  const unique: SimilarMemory[] = []

  for (const memory of memories) {
    // Create a simple hash of content (first 50 chars)
    const hash = memory.content.substring(0, 50).toLowerCase()

    if (!seen.has(hash)) {
      seen.add(hash)
      unique.push(memory)
    }
  }

  return unique
}

/**
 * Ranks memories by relevance considering similarity and importance
 */
export function rankMemories(memories: SimilarMemory[]): SimilarMemory[] {
  return memories.sort((a, b) => {
    // Combined score: 70% similarity, 30% importance
    const scoreA = a.similarity * 0.7 + (a.importance / 10) * 0.3
    const scoreB = b.similarity * 0.7 + (b.importance / 10) * 0.3
    return scoreB - scoreA
  })
}

/**
 * Formats memory metadata for display
 */
export function formatMemoryMetadata(metadata: Record<string, any>): string {
  if (!metadata || Object.keys(metadata).length === 0) {
    return "No additional metadata"
  }

  return Object.entries(metadata)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join(", ")
}

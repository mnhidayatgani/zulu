// ============================================================================
// Smart Context Memory - React Query Hooks
// ============================================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type {
  ChatMemory,
  CreateMemoryInput,
  MemoryStats,
  MemoryType,
  SearchMemoriesInput,
  SimilarMemory,
} from "./types"

/**
 * Fetches user's memories
 */
export function useMemories(
  type?: MemoryType,
  chatId?: string,
  limit: number = 50
) {
  return useQuery<{ memories: ChatMemory[] }>({
    queryKey: ["memories", type, chatId, limit],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (type) params.append("type", type)
      if (chatId) params.append("chat_id", chatId)
      params.append("limit", limit.toString())

      const response = await fetch(`/api/memory?${params}`)
      if (!response.ok) throw new Error("Failed to fetch memories")
      return response.json()
    },
  })
}

/**
 * Creates a new memory
 */
export function useCreateMemory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateMemoryInput) => {
      const response = await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      if (!response.ok) throw new Error("Failed to create memory")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories"] })
    },
  })
}

/**
 * Updates a memory
 */
export function useUpdateMemory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: Partial<ChatMemory> & { id: string }) => {
      const response = await fetch("/api/memory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      })
      if (!response.ok) throw new Error("Failed to update memory")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories"] })
    },
  })
}

/**
 * Deletes a memory
 */
export function useDeleteMemory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/memory?id=${id}`, {
        method: "DELETE",
      })
      if (!response.ok) throw new Error("Failed to delete memory")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories"] })
    },
  })
}

/**
 * Searches for similar memories
 */
export function useSearchMemories() {
  return useMutation<
    {
      memories: SimilarMemory[]
      context_text: string
      count: number
    },
    Error,
    SearchMemoriesInput
  >({
    mutationFn: async (input: SearchMemoriesInput) => {
      const response = await fetch("/api/memory/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      if (!response.ok) throw new Error("Failed to search memories")
      return response.json()
    },
  })
}

/**
 * Gets memory statistics
 */
export function useMemoryStats() {
  return useQuery<MemoryStats>({
    queryKey: ["memory-stats"],
    queryFn: async () => {
      const response = await fetch("/api/memory/stats")
      if (!response.ok) throw new Error("Failed to fetch memory stats")
      return response.json()
    },
  })
}

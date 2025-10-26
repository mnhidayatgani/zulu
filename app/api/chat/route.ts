import { SYSTEM_PROMPT_DEFAULT } from "@/lib/config"
import { formatMemoriesForContext } from "@/lib/memory/utils"
import { getAllModels } from "@/lib/models"
import { getProviderForModel } from "@/lib/openproviders/provider-map"
import { createClient } from "@/lib/supabase/server"
import type { ProviderWithoutOllama } from "@/lib/user-keys"
import { Attachment } from "@ai-sdk/ui-utils"
import { Message as MessageAISDK, streamText, ToolSet } from "ai"
import OpenAI from "openai"
import {
  incrementMessageCount,
  logUserMessage,
  storeAssistantMessage,
  validateAndTrackUsage,
} from "./api"
import { createErrorResponse, extractErrorMessage } from "./utils"

export const maxDuration = 60

type ChatRequest = {
  messages: MessageAISDK[]
  chatId: string
  userId: string
  model: string
  isAuthenticated: boolean
  systemPrompt: string
  enableSearch: boolean
  message_group_id?: string
}

export async function POST(req: Request) {
  try {
    const {
      messages,
      chatId,
      userId,
      model,
      isAuthenticated,
      systemPrompt,
      enableSearch,
      message_group_id,
    } = (await req.json()) as ChatRequest

    if (!messages || !chatId || !userId) {
      return new Response(
        JSON.stringify({ error: "Error, missing information" }),
        { status: 400 }
      )
    }

    const supabase = await validateAndTrackUsage({
      userId,
      model,
      isAuthenticated,
    })

    // Increment message count for successful validation
    if (supabase) {
      await incrementMessageCount({ supabase, userId })
    }

    const userMessage = messages[messages.length - 1]

    if (supabase && userMessage?.role === "user") {
      await logUserMessage({
        supabase,
        userId,
        chatId,
        content: userMessage.content,
        attachments: userMessage.experimental_attachments as Attachment[],
        model,
        isAuthenticated,
        message_group_id,
      })
    }

    const allModels = await getAllModels()
    const modelConfig = allModels.find((m) => m.id === model)

    if (!modelConfig || !modelConfig.apiSdk) {
      throw new Error(`Model ${model} not found`)
    }

    const effectiveSystemPrompt = systemPrompt || SYSTEM_PROMPT_DEFAULT

    // Smart Context Memory - Inject relevant memories
    let memoryContext = ""
    if (isAuthenticated && userId) {
      try {
        const supabaseClient = await createClient()
        if (!supabaseClient) {
          throw new Error("Failed to create Supabase client")
        }

        const userMessage = messages[messages.length - 1]

        // Generate embedding for user's latest message
        const openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        })

        const embeddingResponse = await openai.embeddings.create({
          model: "text-embedding-3-small",
          input: userMessage.content,
        })

        const embedding = embeddingResponse.data[0].embedding

        // Search for similar memories
        const { data: memories, error } = await supabaseClient.rpc(
          "search_similar_memories",
          {
            query_user_id: userId,
            query_embedding: JSON.stringify(embedding),
            match_count: 5,
            match_threshold: 0.7,
          }
        )

        if (!error && memories && memories.length > 0) {
          memoryContext = formatMemoriesForContext(memories as any)

          // Track that these memories were used
          for (const memory of memories) {
            await supabaseClient.rpc("increment_memory_access", {
              memory_id: memory.id,
            })
          }
        }
      } catch (err) {
        console.error("Failed to inject memories:", err)
        // Continue without memories if there's an error
      }
    }

    // Combine system prompt with memory context
    const finalSystemPrompt = memoryContext
      ? `${effectiveSystemPrompt}\n\n## Relevant Context from Memory\n${memoryContext}`
      : effectiveSystemPrompt

    let apiKey: string | undefined
    if (isAuthenticated && userId) {
      const { getEffectiveApiKey } = await import("@/lib/user-keys")
      const provider = getProviderForModel(model)
      apiKey =
        (await getEffectiveApiKey(userId, provider as ProviderWithoutOllama)) ||
        undefined
    }

    const result = streamText({
      model: modelConfig.apiSdk(apiKey, { enableSearch }),
      system: finalSystemPrompt,
      messages: messages,
      tools: {} as ToolSet,
      maxSteps: 10,
      onError: (err: unknown) => {
        console.error("Streaming error occurred:", err)
        // Don't set streamError anymore - let the AI SDK handle it through the stream
      },

      onFinish: async ({ response }) => {
        if (supabase) {
          await storeAssistantMessage({
            supabase,
            chatId,
            messages:
              response.messages as unknown as import("@/app/types/api.types").Message[],
            message_group_id,
            model,
          })
        }
      },
    })

    return result.toDataStreamResponse({
      sendReasoning: true,
      sendSources: true,
      getErrorMessage: (error: unknown) => {
        console.error("Error forwarded to client:", error)
        return extractErrorMessage(error)
      },
    })
  } catch (err: unknown) {
    console.error("Error in /api/chat:", err)
    const error = err as {
      code?: string
      message?: string
      statusCode?: number
    }

    return createErrorResponse(error)
  }
}

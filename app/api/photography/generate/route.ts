/**
 * Photography Image Generation API
 * POST /api/photography/generate
 *
 * Generates professional photography-style images using AI providers
 */

import { generateImage } from "@/lib/photography/providers"
import type { ProviderType } from "@/lib/photography/providers/config"
import {
  getDefaultProvider,
  hasAvailableProviders,
} from "@/lib/photography/providers/config"
import { NextRequest, NextResponse } from "next/server"

/**
 * Request body schema
 */
interface GenerateRequest {
  prompt: string
  provider?: ProviderType
  size?: "1024x1024" | "1024x1792" | "1792x1024"
  quality?: "standard" | "hd"
  style?: "vivid" | "natural"
}

/**
 * Response schema
 */
interface GenerateResponse {
  success: boolean
  imageUrl?: string
  revisedPrompt?: string
  provider?: string
  error?: string
}

/**
 * POST handler for image generation
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<GenerateResponse>> {
  try {
    // Check if any providers are available
    if (!hasAvailableProviders()) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No image generation providers configured. Please add OPENAI_API_KEY or other provider keys to your environment.",
        },
        { status: 503 }
      )
    }

    // Parse request body
    const body = (await request.json()) as GenerateRequest

    // Validate required fields
    if (!body.prompt || typeof body.prompt !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "Missing or invalid 'prompt' field",
        },
        { status: 400 }
      )
    }

    if (body.prompt.length < 3) {
      return NextResponse.json(
        {
          success: false,
          error: "Prompt must be at least 3 characters long",
        },
        { status: 400 }
      )
    }

    if (body.prompt.length > 4000) {
      return NextResponse.json(
        {
          success: false,
          error: "Prompt must be less than 4000 characters",
        },
        { status: 400 }
      )
    }

    // Get provider (use default if not specified)
    const provider = body.provider || getDefaultProvider()

    if (!provider) {
      return NextResponse.json(
        {
          success: false,
          error: "No provider available",
        },
        { status: 503 }
      )
    }

    // Validate size format
    const validSizes = ["1024x1024", "1024x1792", "1792x1024"]
    if (body.size && !validSizes.includes(body.size)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid size. Must be one of: ${validSizes.join(", ")}`,
        },
        { status: 400 }
      )
    }

    // Validate quality
    if (body.quality && !["standard", "hd"].includes(body.quality)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid quality. Must be 'standard' or 'hd'",
        },
        { status: 400 }
      )
    }

    // Validate style
    if (body.style && !["vivid", "natural"].includes(body.style)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid style. Must be 'vivid' or 'natural'",
        },
        { status: 400 }
      )
    }

    // Generate image
    const result = await generateImage({
      provider,
      prompt: body.prompt,
      size: body.size,
      quality: body.quality,
      style: body.style,
    })

    // Return result
    if (result.success) {
      return NextResponse.json({
        success: true,
        imageUrl: result.imageUrl,
        revisedPrompt: result.revisedPrompt,
        provider: result.provider,
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          error: result.error || "Image generation failed",
          provider: result.provider,
        },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("Image generation API error:", error)

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Internal server error occurred",
      },
      { status: 500 }
    )
  }
}

/**
 * GET handler - returns API information
 */
export async function GET(): Promise<NextResponse> {
  const hasProviders = hasAvailableProviders()

  return NextResponse.json({
    endpoint: "/api/photography/generate",
    method: "POST",
    available: hasProviders,
    description: "Generate professional photography-style images using AI",
    requiredFields: {
      prompt: "string (3-4000 characters)",
    },
    optionalFields: {
      provider: "dalle | stability | replicate",
      size: "1024x1024 | 1024x1792 | 1792x1024",
      quality: "standard | hd",
      style: "vivid | natural",
    },
    example: {
      prompt:
        "Professional portrait photography: businessman in suit, natural window light, 85mm f/1.8, warm mood",
      quality: "hd",
      style: "natural",
    },
  })
}

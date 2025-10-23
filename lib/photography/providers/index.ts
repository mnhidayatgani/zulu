import type { ProviderType } from "./config"
import { getProvider } from "./config"
import type { DalleGenerationOptions } from "./dalle"
import { generateWithDalle, validatePhotographyPrompt } from "./dalle"

/**
 * Photography Providers
 * Main entry point for image generation providers
 */

export * from "./dalle"
export * from "./config"

export interface GenerationOptions {
  provider: ProviderType
  prompt: string
  size?: "1024x1024" | "1024x1792" | "1792x1024"
  quality?: "standard" | "hd"
  style?: "vivid" | "natural"
}

export interface GenerationResult {
  success: boolean
  imageUrl?: string
  revisedPrompt?: string
  provider: ProviderType
  error?: string
}

/**
 * Generate image using specified provider
 */
export async function generateImage(
  options: GenerationOptions
): Promise<GenerationResult> {
  // Validate prompt for prohibited terms
  const validation = validatePhotographyPrompt(options.prompt)
  if (!validation.valid) {
    return {
      success: false,
      provider: options.provider,
      error: validation.error,
    }
  }

  // Check if provider is available
  const provider = getProvider(options.provider)
  if (!provider) {
    return {
      success: false,
      provider: options.provider,
      error: `Provider ${options.provider} is not available or not configured`,
    }
  }

  // Route to appropriate provider
  switch (options.provider) {
    case "dalle":
      const dalleOptions: DalleGenerationOptions = {
        prompt: options.prompt,
        size: options.size,
        quality: options.quality,
        style: options.style,
      }
      const result = await generateWithDalle(dalleOptions)
      return {
        ...result,
        provider: "dalle",
      }

    case "stability":
      // TODO: Implement Stability AI provider
      return {
        success: false,
        provider: "stability",
        error: "Stability AI provider not yet implemented",
      }

    case "replicate":
      // TODO: Implement Replicate provider
      return {
        success: false,
        provider: "replicate",
        error: "Replicate provider not yet implemented",
      }

    default:
      return {
        success: false,
        provider: options.provider,
        error: "Unknown provider",
      }
  }
}

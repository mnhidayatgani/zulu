/**
 * DALL-E 3 Provider Integration
 * OpenAI's DALL-E 3 for professional photography-style image generation
 */

import OpenAI from "openai"

export interface DalleGenerationOptions {
  prompt: string
  size?: "1024x1024" | "1024x1792" | "1792x1024"
  quality?: "standard" | "hd"
  style?: "vivid" | "natural"
  n?: number
}

export interface DalleGenerationResult {
  success: boolean
  imageUrl?: string
  revisedPrompt?: string
  error?: string
}

/**
 * Generate professional photography-style images using DALL-E 3
 */
export async function generateWithDalle(
  options: DalleGenerationOptions
): Promise<DalleGenerationResult> {
  try {
    const apiKey = process.env.OPENAI_API_KEY

    if (!apiKey) {
      return {
        success: false,
        error: "OPENAI_API_KEY not configured",
      }
    }

    const openai = new OpenAI({ apiKey })

    // Enhance prompt with photography context
    const enhancedPrompt = enhancePhotographyPrompt(options.prompt)

    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: enhancedPrompt,
      size: options.size || "1024x1024",
      quality: options.quality || "hd",
      style: options.style || "natural",
      n: 1, // DALL-E 3 only supports n=1
    })

    if (!response.data || response.data.length === 0) {
      return {
        success: false,
        error: "No image data returned from DALL-E",
      }
    }

    const imageData = response.data[0]

    if (!imageData?.url) {
      return {
        success: false,
        error: "No image URL returned from DALL-E",
      }
    }

    return {
      success: true,
      imageUrl: imageData.url,
      revisedPrompt: imageData.revised_prompt || options.prompt,
    }
  } catch (error) {
    console.error("DALL-E generation error:", error)

    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}

/**
 * Enhance prompt with photography-specific context
 * This helps DALL-E understand professional photography terminology
 */
function enhancePhotographyPrompt(userPrompt: string): string {
  // Check if prompt already contains photography context
  const hasPhotographyContext =
    /\b(photo|photograph|shot|camera|lens|aperture|lighting|studio)\b/i.test(
      userPrompt
    )

  if (hasPhotographyContext) {
    return userPrompt
  }

  // Add professional photography context
  return `Professional photography: ${userPrompt}`
}

/**
 * Parse photography terminology from prompt to extract camera settings
 */
export function parsePhotographyPrompt(prompt: string): {
  subject?: string
  lighting?: string
  camera?: string
  style?: string
} {
  const result: {
    subject?: string
    lighting?: string
    camera?: string
    style?: string
  } = {}

  // Extract camera settings
  const apertureMatch = prompt.match(/f\/([\d.]+)/i)
  const focalLengthMatch = prompt.match(/(\d+)mm/i)
  const isoMatch = prompt.match(/ISO\s*(\d+)/i)

  if (apertureMatch || focalLengthMatch || isoMatch) {
    result.camera = [
      focalLengthMatch ? `${focalLengthMatch[1]}mm` : null,
      apertureMatch ? `f/${apertureMatch[1]}` : null,
      isoMatch ? `ISO ${isoMatch[1]}` : null,
    ]
      .filter(Boolean)
      .join(", ")
  }

  // Extract lighting
  const lightingTerms = [
    "natural light",
    "studio lighting",
    "soft box",
    "golden hour",
    "blue hour",
    "dramatic lighting",
    "side lighting",
    "backlight",
    "rim light",
  ]
  const lightingMatch = lightingTerms.find((term) =>
    prompt.toLowerCase().includes(term)
  )
  if (lightingMatch) {
    result.lighting = lightingMatch
  }

  // Extract style
  const styleTerms = [
    "portrait",
    "landscape",
    "product",
    "fashion",
    "commercial",
    "editorial",
    "documentary",
    "street photography",
  ]
  const styleMatch = styleTerms.find((term) =>
    prompt.toLowerCase().includes(term)
  )
  if (styleMatch) {
    result.style = styleMatch
  }

  return result
}

/**
 * Build a photography prompt from structured parameters
 */
export function buildPhotographyPrompt(params: {
  subject: string
  style?: string
  lighting?: string
  camera?: {
    focalLength?: string
    aperture?: string
    iso?: string
  }
  mood?: string
  environment?: string
}): string {
  const parts: string[] = []

  // Add style prefix
  if (params.style) {
    parts.push(`${params.style} photography:`)
  } else {
    parts.push("Professional photography:")
  }

  // Add subject
  parts.push(params.subject)

  // Add environment
  if (params.environment) {
    parts.push(`in ${params.environment}`)
  }

  // Add lighting
  if (params.lighting) {
    parts.push(`with ${params.lighting}`)
  }

  // Add camera settings
  if (params.camera) {
    const cameraSettings: string[] = []
    if (params.camera.focalLength)
      cameraSettings.push(params.camera.focalLength)
    if (params.camera.aperture) cameraSettings.push(params.camera.aperture)
    if (params.camera.iso) cameraSettings.push(params.camera.iso)

    if (cameraSettings.length > 0) {
      parts.push(`shot with ${cameraSettings.join(", ")}`)
    }
  }

  // Add mood
  if (params.mood) {
    parts.push(`${params.mood} mood`)
  }

  return parts.join(", ")
}

/**
 * Validate that prompt doesn't contain prohibited face modifications
 */
export function validatePhotographyPrompt(prompt: string): {
  valid: boolean
  error?: string
} {
  const prohibitedTerms = [
    "face swap",
    "change face",
    "different face",
    "age progression",
    "age regression",
    "make younger",
    "make older",
    "change gender",
    "change race",
    "change ethnicity",
    "reshape face",
    "change nose",
    "change jaw",
    "change lips",
    "bigger eyes",
    "smaller eyes",
  ]

  const lowerPrompt = prompt.toLowerCase()

  for (const term of prohibitedTerms) {
    if (lowerPrompt.includes(term)) {
      return {
        valid: false,
        error: `Prohibited term detected: "${term}". Face structure modifications are not allowed.`,
      }
    }
  }

  return { valid: true }
}

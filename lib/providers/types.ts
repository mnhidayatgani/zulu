export interface PromptOptions {
  // Basic generation settings
  numberOfImages?: number
  width?: number
  height?: number
  steps?: number
  guidanceScale?: number

  // Styling options
  style?: "portrait" | "product" | "landscape" | string
  negativePrompt?: string

  // Enhancement options
  enhanceLighting?: boolean
  improveTexture?: boolean
  beautifyFeatures?: boolean

  // Advanced options
  seed?: number
  temperature?: number
  topP?: number

  // Safety options
  safetyCheck?: boolean
  maxRetries?: number
}

export interface GenerationMetadata {
  model: string
  prompt: string
  settings?: Record<string, any>
}

export interface GenerationResult {
  success: boolean
  images?: Buffer[]
  error?: string
  metadata: GenerationMetadata
}

export interface ModelProvider {
  generateImage(
    prompt: string,
    options: PromptOptions
  ): Promise<GenerationResult>
  validateGeneration(image: Buffer): Promise<boolean>
}

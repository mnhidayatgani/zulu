import {
  GenerationResult,
  ModelProvider,
  PromptOptions,
} from "@/lib/providers/types"
import { FaceProtectionSystem } from "../face-protection/face-protection-system"
import { EditOperation } from "../face-protection/types"

interface SeDreamsConfig {
  apiKey: string
  apiEndpoint?: string
  modelVersion?: string
}

interface SeDreamsResponse {
  id: string
  output: {
    images: string[]
    metadata: {
      prompt: string
      negative_prompt?: string
      width: number
      height: number
      steps: number
      guidance_scale: number
    }
  }
}

export class SeDreamsProvider implements ModelProvider {
  private apiKey: string
  private apiEndpoint: string
  private modelVersion: string
  private faceProtection: FaceProtectionSystem

  constructor(config: SeDreamsConfig) {
    this.apiKey = config.apiKey
    this.apiEndpoint =
      config.apiEndpoint || "https://api.sedreams.bytedance.com/v1"
    this.modelVersion = config.modelVersion || "4.0"
    this.faceProtection = new FaceProtectionSystem()
  }

  private async callSeDreamsAPI(
    prompt: string,
    options: PromptOptions
  ): Promise<SeDreamsResponse> {
    const response = await fetch(`${this.apiEndpoint}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: `sedreams-${this.modelVersion}`,
        prompt,
        negative_prompt: options.negativePrompt,
        num_images: options.numberOfImages || 1,
        width: options.width || 1024,
        height: options.height || 1024,
        steps: options.steps || 30,
        guidance_scale: options.guidanceScale || 7.5,
        safety_check: true, // Always enable safety checks
        enhance_face: false, // We'll handle face enhancement ourselves
      }),
    })

    if (!response.ok) {
      throw new Error(`SeDreams API error: ${response.statusText}`)
    }

    return await response.json()
  }

  private async validateAndEnhanceImage(
    imageBuffer: Buffer,
    options: PromptOptions
  ): Promise<Buffer> {
    // Detect faces in the generated image
    const faces = await this.faceProtection.detectFaces(imageBuffer)

    if (faces.length > 0) {
      // Apply our safe enhancements if faces are detected
      let enhancedImage = imageBuffer

      if (options.enhanceLighting) {
        enhancedImage = await this.faceProtection.enhanceLighting(
          faces[0],
          enhancedImage
        )
      }

      if (options.improveTexture) {
        enhancedImage = await this.faceProtection.improveTexture(
          faces[0],
          enhancedImage
        )
      }

      if (options.beautifyFeatures) {
        enhancedImage = await this.faceProtection.beautifyFeatures(
          faces[0],
          enhancedImage
        )
      }

      return enhancedImage
    }

    return imageBuffer
  }

  async generateImage(
    prompt: string,
    options: PromptOptions
  ): Promise<GenerationResult> {
    try {
      // First, check if any requested enhancements are safe
      const operation: EditOperation = {
        type: "enhance",
        region: "face",
        parameters: {
          enhanceLighting: options.enhanceLighting,
          improveTexture: options.improveTexture,
          beautifyFeatures: options.beautifyFeatures,
        },
      }

      // Block any unsafe operations before generation
      await this.faceProtection.preventStructuralChanges(operation)

      // Enhance prompt for better results
      const enhancedPrompt = this.enhancePrompt(prompt, options)

      // Generate image with SeDreams
      const response = await this.callSeDreamsAPI(enhancedPrompt, options)

      // Process each generated image
      const processedImages = await Promise.all(
        response.output.images.map(async (base64Image) => {
          // Convert base64 to buffer
          const imageBuffer = Buffer.from(base64Image, "base64")

          // Validate the generated image
          const isValid = await this.validateGeneration(imageBuffer)
          if (!isValid) {
            throw new Error("Generated image failed safety validation")
          }

          // Apply safe enhancements if requested
          const enhancedImage = await this.validateAndEnhanceImage(
            imageBuffer,
            options
          )

          // Final validation after enhancements
          const validationResult =
            await this.faceProtection.validateModification(
              imageBuffer,
              enhancedImage
            )

          if (!validationResult.isValid) {
            console.warn(
              "Enhancements were reverted due to safety concerns:",
              validationResult.reason
            )
            return imageBuffer
          }

          return enhancedImage
        })
      )

      return {
        success: true,
        images: processedImages,
        metadata: {
          model: `SeDreams ${this.modelVersion}`,
          prompt: enhancedPrompt,
          settings: response.output.metadata,
        },
      }
    } catch (error) {
      console.error("Error generating image with SeDreams:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        metadata: {
          model: `SeDreams ${this.modelVersion}`,
          prompt,
        },
      }
    }
  }

  private enhancePrompt(prompt: string, options: PromptOptions): string {
    // Add quality boosters and style guidance
    const qualityBoosters = [
      "highly detailed",
      "professional photography",
      "sharp focus",
      "studio lighting",
    ]

    // Add style-specific boosters based on options
    if (options.style) {
      switch (options.style.toLowerCase()) {
        case "portrait":
          qualityBoosters.push(
            "professional portrait",
            "bokeh",
            "soft lighting"
          )
          break
        case "product":
          qualityBoosters.push(
            "product photography",
            "commercial quality",
            "clean background"
          )
          break
        case "landscape":
          qualityBoosters.push(
            "dramatic lighting",
            "golden hour",
            "high resolution"
          )
          break
      }
    }

    // Combine original prompt with boosters
    return `${prompt}, ${qualityBoosters.join(", ")}`
  }

  async validateGeneration(image: Buffer): Promise<boolean> {
    // Use face protection system to validate the generation
    const faces = await this.faceProtection.detectFaces(image)

    if (faces.length > 0) {
      // Ensure no face modifications are present
      const validation = await this.faceProtection.validateModification(
        image,
        image // Compare with itself to check for any suspicious patterns
      )

      return validation.isValid
    }

    return true // No faces to validate
  }
}

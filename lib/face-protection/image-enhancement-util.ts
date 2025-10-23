import sharp from "sharp"
import { FaceData } from "./types"

export class ImageEnhancementUtil {
  /**
   * Enhances lighting in the face region
   * @param imageBuffer Original image
   * @param faceData Face detection data
   * @param options Enhancement options
   */
  public static async enhanceLighting(
    imageBuffer: Buffer,
    faceData: FaceData,
    options: {
      brightness?: number // -1 to 1
      contrast?: number // -1 to 1
      exposure?: number // -1 to 1
    } = {}
  ): Promise<Buffer> {
    const { brightness = 0, contrast = 0, exposure = 0 } = options

    // Ensure values are within safe bounds
    const safeBrightness = Math.max(-1, Math.min(1, brightness))
    const safeContrast = Math.max(-1, Math.min(1, contrast))
    const safeExposure = Math.max(-1, Math.min(1, exposure))

    // Convert adjustments to sharp parameters
    const brightnessValue = Math.round((safeBrightness + 1) * 100)
    const contrastValue = Math.round((safeContrast + 1) * 100)
    const exposureValue = Math.round(safeExposure * 2)

    try {
      // Process the image
      const enhanced = await sharp(imageBuffer)
        .modulate({
          brightness: brightnessValue,
          saturation: 1, // Keep saturation unchanged
        })
        .gamma(
          exposureValue > 0
            ? 1 - exposureValue / 4
            : 1 + Math.abs(exposureValue) / 4
        )
        .contrast(contrastValue)
        .toBuffer()

      return enhanced
    } catch (error) {
      console.error("Error enhancing lighting:", error)
      return imageBuffer // Return original if enhancement fails
    }
  }

  /**
   * Improves skin texture while preserving important details
   * @param imageBuffer Original image
   * @param faceData Face detection data
   * @param options Enhancement options
   */
  public static async improveTexture(
    imageBuffer: Buffer,
    faceData: FaceData,
    options: {
      smoothing?: number // 0 to 1
      sharpness?: number // 0 to 1
      denoise?: number // 0 to 1
    } = {}
  ): Promise<Buffer> {
    const { smoothing = 0.5, sharpness = 0.3, denoise = 0.5 } = options

    // Ensure values are within safe bounds
    const safeSmoothing = Math.max(0, Math.min(1, smoothing))
    const safeSharpness = Math.max(0, Math.min(1, sharpness))
    const safeDenoise = Math.max(0, Math.min(1, denoise))

    try {
      // Apply selective smoothing and sharpening
      const enhanced = await sharp(imageBuffer)
        // Denoise first
        .median(Math.round(safeDenoise * 5))
        // Apply subtle smoothing
        .blur(safeSmoothing * 0.8)
        // Enhance details
        .sharpen({
          sigma: safeSharpness * 1.5,
          m1: 1,
          m2: 2,
          x1: 2,
          y2: 10,
          y3: 20,
        })
        .toBuffer()

      return enhanced
    } catch (error) {
      console.error("Error improving texture:", error)
      return imageBuffer
    }
  }

  /**
   * Enhances facial features within safe boundaries
   * @param imageBuffer Original image
   * @param faceData Face detection data
   * @param options Enhancement options
   */
  public static async beautifyFeatures(
    imageBuffer: Buffer,
    faceData: FaceData,
    options: {
      clarity?: number // 0 to 1
      vibrancy?: number // 0 to 1
      toneBalance?: number // 0 to 1
    } = {}
  ): Promise<Buffer> {
    const { clarity = 0.5, vibrancy = 0.3, toneBalance = 0.5 } = options

    // Ensure values are within safe bounds
    const safeClarity = Math.max(0, Math.min(1, clarity))
    const safeVibrancy = Math.max(0, Math.min(1, vibrancy))
    const safeToneBalance = Math.max(0, Math.min(1, toneBalance))

    try {
      // Apply safe enhancements that don't modify facial structure
      const enhanced = await sharp(imageBuffer)
        // Enhance overall clarity
        .sharpen({
          sigma: safeClarity * 1.2,
          m1: 1,
          m2: 1.5,
          x1: 1,
          y2: 5,
          y3: 10,
        })
        // Adjust color vibrance
        .modulate({
          saturation: 1 + safeVibrancy * 0.3,
          brightness: 1,
        })
        // Balance tones
        .linear(
          safeToneBalance * 0.2 + 1, // Multiply
          0 // Offset
        )
        .toBuffer()

      return enhanced
    } catch (error) {
      console.error("Error beautifying features:", error)
      return imageBuffer
    }
  }

  /**
   * Validates if the enhancement is within safe bounds
   * @param beforeImage Original image buffer
   * @param afterImage Enhanced image buffer
   * @param threshold Maximum allowed difference
   */
  public static async validateEnhancement(
    beforeImage: Buffer,
    afterImage: Buffer,
    threshold: number = 0.2
  ): Promise<boolean> {
    try {
      // Get image stats before and after
      const [beforeStats, afterStats] = await Promise.all([
        sharp(beforeImage).stats(),
        sharp(afterImage).stats(),
      ])

      // Calculate differences in various metrics
      const channelDiffs = beforeStats.channels.map((channel, i) => {
        const afterChannel = afterStats.channels[i]
        return Math.abs(channel.mean - afterChannel.mean) / 255
      })

      // Check if any channel has changed more than the threshold
      const maxDiff = Math.max(...channelDiffs)
      return maxDiff <= threshold
    } catch (error) {
      console.error("Error validating enhancement:", error)
      return false
    }
  }
}

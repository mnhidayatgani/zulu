/**
 * Blur Processor
 * Handles various blur techniques for face protection
 */

import sharp from "sharp"
import { FaceData } from "../types"

export interface BlurOptions {
  type: "gaussian" | "pixelate" | "box"
  strength: number // 1-10
  radius?: number
  preserveEdges?: boolean
}

export class BlurProcessor {
  /**
   * Apply blur to detected faces in an image
   */
  public static async blurFaces(
    imageBuffer: Buffer,
    faces: FaceData[],
    options: BlurOptions = { type: "gaussian", strength: 5 }
  ): Promise<Buffer> {
    const image = sharp(imageBuffer)
    const metadata = await image.metadata()

    if (!metadata.width || !metadata.height) {
      throw new Error("Invalid image metadata")
    }

    // Convert to composite operations for each face
    const composites = await Promise.all(
      faces.map((face) =>
        this.createBlurredFaceRegion(imageBuffer, face, options, metadata)
      )
    )

    // Apply all face blurs
    return await image.composite(composites).toBuffer()
  }

  /**
   * Create a blurred region for a single face
   */
  private static async createBlurredFaceRegion(
    imageBuffer: Buffer,
    face: FaceData,
    options: BlurOptions,
    metadata: sharp.Metadata
  ): Promise<sharp.OverlayOptions> {
    const { boundingBox } = face

    // Add padding to cover full face area
    const padding = boundingBox.width * 0.2
    const x = Math.max(0, Math.floor(boundingBox.x - padding))
    const y = Math.max(0, Math.floor(boundingBox.y - padding))
    const width = Math.min(
      (metadata.width ?? 0) - x,
      Math.ceil(boundingBox.width + padding * 2)
    )
    const height = Math.min(
      (metadata.height ?? 0) - y,
      Math.ceil(boundingBox.height + padding * 2)
    )

    // Extract face region
    const faceRegion = await sharp(imageBuffer)
      .extract({ left: x, top: y, width, height })
      .toBuffer()

    // Apply blur based on type
    let blurredRegion: Buffer
    switch (options.type) {
      case "gaussian":
        blurredRegion = await this.applyGaussianBlur(
          faceRegion,
          options.strength
        )
        break
      case "pixelate":
        blurredRegion = await this.applyPixelation(faceRegion, options.strength)
        break
      case "box":
        blurredRegion = await this.applyBoxBlur(faceRegion, options.strength)
        break
      default:
        blurredRegion = await this.applyGaussianBlur(
          faceRegion,
          options.strength
        )
    }

    return {
      input: blurredRegion,
      left: x,
      top: y,
    }
  }

  /**
   * Apply Gaussian blur
   */
  private static async applyGaussianBlur(
    buffer: Buffer,
    strength: number
  ): Promise<Buffer> {
    // Map strength (1-10) to sigma (1-30)
    const sigma = Math.min(30, Math.max(1, strength * 3))

    return await sharp(buffer).blur(sigma).toBuffer()
  }

  /**
   * Apply pixelation effect
   */
  private static async applyPixelation(
    buffer: Buffer,
    strength: number
  ): Promise<Buffer> {
    const image = sharp(buffer)
    const metadata = await image.metadata()

    if (!metadata.width || !metadata.height) {
      throw new Error("Invalid image metadata")
    }

    // Map strength (1-10) to pixelation level
    const pixelSize = Math.max(2, Math.floor(strength * 2))

    // Downscale
    const smallWidth = Math.max(1, Math.floor(metadata.width / pixelSize))
    const smallHeight = Math.max(1, Math.floor(metadata.height / pixelSize))

    // Downscale then upscale for pixelation effect
    return await image
      .resize(smallWidth, smallHeight, {
        kernel: sharp.kernel.nearest,
      })
      .resize(metadata.width, metadata.height, {
        kernel: sharp.kernel.nearest,
      })
      .toBuffer()
  }

  /**
   * Apply box blur (faster alternative to Gaussian)
   */
  private static async applyBoxBlur(
    buffer: Buffer,
    strength: number
  ): Promise<Buffer> {
    // Map strength (1-10) to blur radius
    const radius = Math.min(20, Math.max(1, strength * 2))

    return await sharp(buffer).blur(radius).toBuffer()
  }

  /**
   * Create a preview of blurred image (lower quality for faster processing)
   */
  public static async createPreview(
    imageBuffer: Buffer,
    faces: FaceData[],
    options: BlurOptions,
    maxWidth: number = 800
  ): Promise<Buffer> {
    // Resize image for preview
    const preview = await sharp(imageBuffer)
      .resize(maxWidth, null, {
        withoutEnlargement: true,
        fit: "inside",
      })
      .toBuffer()

    const metadata = await sharp(preview).metadata()
    const scale =
      (metadata.width ?? 1) / (await sharp(imageBuffer).metadata()).width!

    // Scale face bounding boxes
    const scaledFaces: FaceData[] = faces.map((face) => ({
      ...face,
      boundingBox: {
        x: face.boundingBox.x * scale,
        y: face.boundingBox.y * scale,
        width: face.boundingBox.width * scale,
        height: face.boundingBox.height * scale,
      },
    }))

    return await this.blurFaces(preview, scaledFaces, options)
  }

  /**
   * Detect if blur was applied to an image
   */
  public static async detectBlur(imageBuffer: Buffer): Promise<{
    isBlurred: boolean
    confidence: number
  }> {
    const image = sharp(imageBuffer)
    const stats = await image.stats()

    // Use Laplacian variance to detect blur
    // Lower variance = more blur
    const channels = stats.channels as Array<{ mean: number; stdev: number }>
    const avgStdev =
      channels.reduce((sum, ch) => sum + ch.stdev, 0) / channels.length

    // Normalized confidence (0-1)
    const confidence = Math.min(1, avgStdev / 50)

    return {
      isBlurred: avgStdev < 30,
      confidence,
    }
  }
}

// ============================================================================
// Advanced Image Tools - Utilities
// ============================================================================

import sharp from "sharp"
import type {
  AdjustmentOptions,
  CropOptions,
  FilterOptions,
  FilterType,
  ImageDimensions,
  ImageFormat,
  ProcessedImage,
  ResizeMode,
  ResizeOptions,
} from "./types"

/**
 * Converts base64 image data to Buffer
 */
export function base64ToBuffer(base64: string): Buffer {
  // Remove data URI prefix if present
  const base64Data = base64.replace(/^data:image\/\w+;base64,/, "")
  return Buffer.from(base64Data, "base64")
}

/**
 * Converts Buffer to base64 with data URI
 */
export function bufferToBase64(buffer: Buffer, format: ImageFormat): string {
  const base64 = buffer.toString("base64")
  return `data:image/${format};base64,${base64}`
}

/**
 * Gets image dimensions
 */
export async function getImageDimensions(
  imageBuffer: Buffer
): Promise<ImageDimensions> {
  const metadata = await sharp(imageBuffer).metadata()
  return {
    width: metadata.width || 0,
    height: metadata.height || 0,
  }
}

/**
 * Resizes an image
 */
export async function resizeImage(
  imageBuffer: Buffer,
  options: ResizeOptions
): Promise<Buffer> {
  let sharpInstance = sharp(imageBuffer)

  const resizeOptions: any = {}

  if (options.width) resizeOptions.width = options.width
  if (options.height) resizeOptions.height = options.height

  // Set fit mode
  if (options.mode) {
    resizeOptions.fit = options.mode
  }

  // Maintain aspect ratio by default
  if (options.maintainAspectRatio !== false) {
    resizeOptions.withoutEnlargement = true
  }

  sharpInstance = sharpInstance.resize(resizeOptions)

  return await sharpInstance.toBuffer()
}

/**
 * Crops an image
 */
export async function cropImage(
  imageBuffer: Buffer,
  options: CropOptions
): Promise<Buffer> {
  return await sharp(imageBuffer)
    .extract({
      left: options.x,
      top: options.y,
      width: options.width,
      height: options.height,
    })
    .toBuffer()
}

/**
 * Applies a filter to an image
 */
export async function applyFilter(
  imageBuffer: Buffer,
  options: FilterOptions
): Promise<Buffer> {
  let sharpInstance = sharp(imageBuffer)
  const intensity = options.intensity || 100

  switch (options.type) {
    case "grayscale":
      sharpInstance = sharpInstance.grayscale()
      break

    case "sepia":
      // Sepia tone using color matrix
      sharpInstance = sharpInstance.recomb([
        [0.393, 0.769, 0.189],
        [0.349, 0.686, 0.168],
        [0.272, 0.534, 0.131],
      ])
      break

    case "blur":
      const blurAmount = (intensity / 100) * 10 // 0-10 range
      sharpInstance = sharpInstance.blur(blurAmount)
      break

    case "sharpen":
      sharpInstance = sharpInstance.sharpen()
      break

    case "invert":
      sharpInstance = sharpInstance.negate()
      break

    case "none":
    default:
      // No filter
      break
  }

  return await sharpInstance.toBuffer()
}

/**
 * Applies adjustments (brightness, contrast, saturation)
 */
export async function applyAdjustments(
  imageBuffer: Buffer,
  options: AdjustmentOptions
): Promise<Buffer> {
  let sharpInstance = sharp(imageBuffer)

  // Brightness: -100 to 100 → multiply by 0-2
  if (options.brightness !== undefined) {
    const multiplier = 1 + options.brightness / 100
    sharpInstance = sharpInstance.modulate({
      brightness: multiplier,
    })
  }

  // Saturation: -100 to 100 → 0 to 2
  if (options.saturation !== undefined) {
    const saturation = 1 + options.saturation / 100
    sharpInstance = sharpInstance.modulate({
      saturation,
    })
  }

  // Hue rotation: 0-360 degrees
  if (options.hue !== undefined) {
    sharpInstance = sharpInstance.modulate({
      hue: options.hue,
    })
  }

  // Contrast (linear adjustment)
  if (options.contrast !== undefined) {
    const contrastFactor = (options.contrast + 100) / 100
    sharpInstance = sharpInstance.linear(contrastFactor, 0)
  }

  return await sharpInstance.toBuffer()
}

/**
 * Rotates an image
 */
export async function rotateImage(
  imageBuffer: Buffer,
  degrees: number
): Promise<Buffer> {
  return await sharp(imageBuffer).rotate(degrees).toBuffer()
}

/**
 * Flips an image horizontally or vertically
 */
export async function flipImage(
  imageBuffer: Buffer,
  direction: "horizontal" | "vertical"
): Promise<Buffer> {
  if (direction === "horizontal") {
    return await sharp(imageBuffer).flop().toBuffer()
  } else {
    return await sharp(imageBuffer).flip().toBuffer()
  }
}

/**
 * Converts image format
 */
export async function convertFormat(
  imageBuffer: Buffer,
  format: ImageFormat,
  quality: number = 90
): Promise<Buffer> {
  let sharpInstance = sharp(imageBuffer)

  switch (format) {
    case "jpeg":
      sharpInstance = sharpInstance.jpeg({ quality })
      break
    case "png":
      sharpInstance = sharpInstance.png({ quality })
      break
    case "webp":
      sharpInstance = sharpInstance.webp({ quality })
      break
    case "avif":
      sharpInstance = sharpInstance.avif({ quality })
      break
  }

  return await sharpInstance.toBuffer()
}

/**
 * Generates image thumbnail
 */
export async function generateThumbnail(
  imageBuffer: Buffer,
  size: number = 200
): Promise<Buffer> {
  return await sharp(imageBuffer)
    .resize(size, size, {
      fit: "cover",
      position: "center",
    })
    .toBuffer()
}

/**
 * Optimizes image for web (reduce file size)
 */
export async function optimizeForWeb(
  imageBuffer: Buffer,
  maxWidth: number = 1920
): Promise<Buffer> {
  const metadata = await sharp(imageBuffer).metadata()
  const shouldResize = metadata.width && metadata.width > maxWidth

  let sharpInstance = sharp(imageBuffer)

  if (shouldResize) {
    sharpInstance = sharpInstance.resize(maxWidth, undefined, {
      fit: "inside",
      withoutEnlargement: true,
    })
  }

  return await sharpInstance.webp({ quality: 85 }).toBuffer()
}

/**
 * Validates image dimensions
 */
export function validateDimensions(
  width: number | undefined,
  height: number | undefined,
  maxWidth: number = 4096,
  maxHeight: number = 4096
): { valid: boolean; error?: string } {
  if (width && width > maxWidth) {
    return { valid: false, error: `Width exceeds maximum of ${maxWidth}px` }
  }

  if (height && height > maxHeight) {
    return { valid: false, error: `Height exceeds maximum of ${maxHeight}px` }
  }

  if (width && width < 1) {
    return { valid: false, error: "Width must be at least 1px" }
  }

  if (height && height < 1) {
    return { valid: false, error: "Height must be at least 1px" }
  }

  return { valid: true }
}

/**
 * Calculates aspect ratio
 */
export function calculateAspectRatio(
  width: number,
  height: number
): { ratio: number; common: string | null } {
  const ratio = width / height

  // Common aspect ratios
  const commonRatios: Record<string, number> = {
    "1:1": 1,
    "4:3": 4 / 3,
    "3:2": 3 / 2,
    "16:9": 16 / 9,
    "21:9": 21 / 9,
  }

  for (const [name, value] of Object.entries(commonRatios)) {
    if (Math.abs(ratio - value) < 0.01) {
      return { ratio, common: name }
    }
  }

  return { ratio, common: null }
}

/**
 * Calculates dimensions to maintain aspect ratio
 */
export function calculateDimensionsForAspectRatio(
  currentWidth: number,
  currentHeight: number,
  targetAspectRatio: number
): ImageDimensions {
  const currentRatio = currentWidth / currentHeight

  if (currentRatio > targetAspectRatio) {
    // Width is larger, adjust width
    return {
      width: Math.round(currentHeight * targetAspectRatio),
      height: currentHeight,
    }
  } else {
    // Height is larger, adjust height
    return {
      width: currentWidth,
      height: Math.round(currentWidth / targetAspectRatio),
    }
  }
}

/**
 * Estimates file size after compression
 */
export async function estimateFileSize(
  imageBuffer: Buffer,
  format: ImageFormat,
  quality: number
): Promise<number> {
  const converted = await convertFormat(imageBuffer, format, quality)
  return converted.length
}

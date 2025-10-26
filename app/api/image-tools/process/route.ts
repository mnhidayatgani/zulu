import { getPresetById } from "@/lib/image-tools/presets"
import type {
  ImageOperation,
  ProcessedImage,
  ProcessImageInput,
} from "@/lib/image-tools/types"
import {
  applyAdjustments,
  applyFilter,
  base64ToBuffer,
  bufferToBase64,
  convertFormat,
  cropImage,
  flipImage,
  getImageDimensions,
  resizeImage,
  rotateImage,
  validateDimensions,
} from "@/lib/image-tools/utils"
import { NextResponse } from "next/server"

export const maxDuration = 60

/**
 * POST /api/image-tools/process
 * Process image with multiple operations OR apply a preset
 */
export async function POST(req: Request) {
  try {
    const body = await req.json()

    // Support both formats: {imageData, operations} and {image, preset}
    const imageData = body.imageData || body.image
    const preset = body.preset

    if (!imageData) {
      return NextResponse.json(
        { error: "Image data is required (imageData or image field)" },
        { status: 400 }
      )
    }

    // If preset is provided, convert to operations
    let operations: ImageOperation[] = body.operations || []

    if (preset && operations.length === 0) {
      const presetData = getPresetById(preset)
      if (!presetData) {
        return NextResponse.json(
          { error: `Preset not found: ${preset}` },
          { status: 404 }
        )
      }
      operations = presetData.operations
    }

    if (operations.length === 0) {
      return NextResponse.json(
        {
          error:
            "At least one operation is required (via operations array or preset)",
        },
        { status: 400 }
      )
    }

    const input: ProcessImageInput = {
      imageData,
      operations,
      outputFormat: body.outputFormat,
      quality: body.quality,
    }

    // Convert base64 to buffer
    let imageBuffer = base64ToBuffer(input.imageData)
    const appliedOperations: string[] = []

    // Apply each operation in sequence
    for (const operation of input.operations) {
      try {
        imageBuffer = await applyOperation(imageBuffer, operation)
        appliedOperations.push(operation.type)
      } catch (error: any) {
        console.error(`Error applying operation ${operation.type}:`, error)
        return NextResponse.json(
          {
            error: `Failed to apply ${operation.type}: ${error.message}`,
          },
          { status: 500 }
        )
      }
    }

    // Convert to output format
    const outputFormat = input.outputFormat || "jpeg"
    const quality = input.quality || 90
    const finalBuffer = await convertFormat(imageBuffer, outputFormat, quality)

    // Get final dimensions
    const dimensions = await getImageDimensions(finalBuffer)

    // Convert to base64
    const base64Result = bufferToBase64(finalBuffer, outputFormat)

    const result: ProcessedImage = {
      data: base64Result,
      format: outputFormat,
      width: dimensions.width,
      height: dimensions.height,
      size: finalBuffer.length,
      operations_applied: appliedOperations,
    }

    return NextResponse.json(result)
  } catch (error: any) {
    console.error("Error in POST /api/image-tools/process:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

/**
 * Apply a single operation to image buffer
 */
async function applyOperation(
  buffer: Buffer,
  operation: ImageOperation
): Promise<Buffer> {
  switch (operation.type) {
    case "resize":
      // Validate dimensions
      const validation = validateDimensions(
        operation.options.width,
        operation.options.height
      )
      if (!validation.valid) {
        throw new Error(validation.error)
      }
      return await resizeImage(buffer, operation.options)

    case "crop":
      return await cropImage(buffer, operation.options)

    case "filter":
      return await applyFilter(buffer, operation.options)

    case "adjust":
      return await applyAdjustments(buffer, operation.options)

    case "rotate":
      return await rotateImage(buffer, operation.options.degrees || 90)

    case "flip":
      return await flipImage(
        buffer,
        operation.options.direction || "horizontal"
      )

    default:
      throw new Error(`Unknown operation type: ${operation.type}`)
  }
}

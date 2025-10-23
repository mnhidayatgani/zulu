import sharp from "sharp"
import { FaceDetectionUtil } from "./face-detection-util"
import { ImageEnhancementUtil } from "./image-enhancement-util"
import { EditOperation, FaceData, ValidationResult } from "./types"

export class FaceProtectionSystem {
  private faceDetectionUtil: FaceDetectionUtil | null = null

  private async initializeFaceDetection() {
    if (!this.faceDetectionUtil) {
      this.faceDetectionUtil = await FaceDetectionUtil.getInstance()
    }
  }

  private async validateEnhancementBoundaries(
    operation: EditOperation
  ): Promise<ValidationResult> {
    const modifications: Array<{
      type: string
      severity: "low" | "medium" | "high"
      description: string
    }> = []

    if (operation.type !== "enhance") {
      return {
        isValid: false,
        reason: "Unsupported operation type",
        modifications: [
          {
            type: "operation",
            severity: "high",
            description: "Only enhancement operations are supported",
          },
        ],
      }
    }

    const numericBounds: Record<
      string,
      {
        min: number
        max: number
      }
    > = {
      brightness: { min: -0.5, max: 0.5 },
      contrast: { min: -0.5, max: 0.5 },
      exposure: { min: -0.3, max: 0.3 },
      smoothing: { min: 0, max: 0.6 },
      sharpness: { min: 0, max: 0.5 },
      denoise: { min: 0, max: 0.6 },
      clarity: { min: 0, max: 0.6 },
      vibrancy: { min: 0, max: 0.5 },
      toneBalance: { min: 0, max: 0.5 },
    }

    const params = operation.parameters as Record<string, unknown>

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) {
        continue
      }

      if (typeof value === "number") {
        const bounds = numericBounds[key]

        if (!bounds) {
          modifications.push({
            type: "parameter",
            severity: "low",
            description: `Parameter ${key} is not permitted for facial enhancements`,
          })
          continue
        }

        if (value < bounds.min || value > bounds.max) {
          modifications.push({
            type: "parameter",
            severity: "medium",
            description: `Parameter ${key} exceeds safe bounds (${bounds.min} to ${bounds.max})`,
          })
        }
      } else if (typeof value !== "boolean") {
        modifications.push({
          type: "parameter",
          severity: "low",
          description: `Parameter ${key} has an unsupported value type`,
        })
      }
    }

    return {
      isValid: modifications.length === 0,
      reason:
        modifications.length > 0
          ? "Parameters exceed safe boundaries"
          : undefined,
      modifications: modifications.length > 0 ? modifications : undefined,
    }
  }

  public async detectFaces(imageBuffer: Buffer): Promise<FaceData[]> {
    await this.initializeFaceDetection()
    if (!this.faceDetectionUtil) {
      throw new Error("Failed to initialize face detection")
    }
    return await this.faceDetectionUtil.detectFaces(imageBuffer)
  }

  public async validateModification(
    beforeImage: Buffer,
    afterImage: Buffer
  ): Promise<ValidationResult> {
    await this.initializeFaceDetection()
    if (!this.faceDetectionUtil) {
      throw new Error("Failed to initialize face detection")
    }

    // First, detect faces in both images
    const [beforeFaces, afterFaces] = await Promise.all([
      this.detectFaces(beforeImage),
      this.detectFaces(afterImage),
    ])

    // Check face count consistency
    if (beforeFaces.length !== afterFaces.length) {
      return {
        isValid: false,
        reason: "Face count mismatch between original and modified images",
        modifications: [
          {
            type: "structural",
            severity: "high",
            description: "Number of detected faces changed",
          },
        ],
      }
    }

    const modifications: Array<{
      type: string
      severity: "low" | "medium" | "high"
      description: string
    }> = []

    // Compare each face
    for (let i = 0; i < beforeFaces.length; i++) {
      const before = beforeFaces[i]
      const after = afterFaces[i]

      // Check bounding box consistency
      const widthDiff = Math.abs(
        before.boundingBox.width - after.boundingBox.width
      )
      const heightDiff = Math.abs(
        before.boundingBox.height - after.boundingBox.height
      )
      const positionDiff =
        Math.abs(before.boundingBox.x - after.boundingBox.x) +
        Math.abs(before.boundingBox.y - after.boundingBox.y)

      const allowedSizeDiff = before.boundingBox.width * 0.1 // 10% threshold
      const allowedPositionDiff = before.boundingBox.width * 0.1

      if (
        widthDiff > allowedSizeDiff ||
        heightDiff > allowedSizeDiff ||
        positionDiff > allowedPositionDiff
      ) {
        modifications.push({
          type: "structural",
          severity: "high",
          description: `Face ${i + 1} size significantly changed`,
        })
      }

      // Check for significant landmark changes
      const landmarkCount = Math.min(
        before.landmarks.length,
        after.landmarks.length
      )

      for (let j = 0; j < landmarkCount; j++) {
        const beforePoint = before.landmarks[j]
        const afterPoint = after.landmarks[j]

        // Skip if landmark types don't match
        if (beforePoint.type !== afterPoint.type) continue

        const landmarkDiff = Math.sqrt(
          Math.pow(afterPoint.x - beforePoint.x, 2) +
            Math.pow(afterPoint.y - beforePoint.y, 2)
        )

        const allowedLandmarkDiff = before.boundingBox.width * 0.05 // 5% threshold

        if (landmarkDiff > allowedLandmarkDiff) {
          modifications.push({
            type: "landmark",
            severity: beforePoint.type.includes("eye") ? "high" : "medium",
            description: `Face ${i + 1} ${beforePoint.type} position significantly changed`,
          })
        }
      }
    }

    // Check image statistics to detect global modifications
    const imageStats = await Promise.all([
      sharp(beforeImage).stats(),
      sharp(afterImage).stats(),
    ])

    // Check for significant color/lighting changes
    const [beforeStats, afterStats] = imageStats
    const beforeChannels = beforeStats.channels as Array<{ mean: number }>
    const afterChannels = afterStats.channels as Array<{ mean: number }>

    const channelDiffs = beforeChannels.map((channel, index) => {
      const afterChannel = afterChannels[index]
      if (!afterChannel) {
        return 0
      }
      return Math.abs(channel.mean - afterChannel.mean) / 255
    })

    const maxColorDiff = channelDiffs.length ? Math.max(...channelDiffs) : 0
    if (maxColorDiff > 0.2) {
      // 20% threshold
      modifications.push({
        type: "appearance",
        severity: "medium",
        description: "Significant color or lighting changes detected",
      })
    }

    return {
      isValid: modifications.length === 0,
      reason:
        modifications.length > 0 ? "Detected unsafe modifications" : undefined,
      modifications: modifications.length > 0 ? modifications : undefined,
    }
  }

  public async enhanceLighting(
    faceData: FaceData,
    image: Buffer
  ): Promise<Buffer> {
    // Enhance lighting with safe parameters
    const enhanced = await ImageEnhancementUtil.enhanceLighting(
      image,
      faceData,
      {
        brightness: 0.2,
        contrast: 0.3,
        exposure: 0.1,
      }
    )

    // Validate the enhancement
    const isValid = await ImageEnhancementUtil.validateEnhancement(
      image,
      enhanced
    )
    if (!isValid) {
      console.warn(
        "Lighting enhancement exceeded safe bounds, returning original"
      )
      return image
    }

    return enhanced
  }

  public async improveTexture(
    faceData: FaceData,
    image: Buffer
  ): Promise<Buffer> {
    // Improve texture with conservative parameters
    const enhanced = await ImageEnhancementUtil.improveTexture(
      image,
      faceData,
      {
        smoothing: 0.3,
        sharpness: 0.2,
        denoise: 0.4,
      }
    )

    // Validate the enhancement
    const isValid = await ImageEnhancementUtil.validateEnhancement(
      image,
      enhanced
    )
    if (!isValid) {
      console.warn(
        "Texture enhancement exceeded safe bounds, returning original"
      )
      return image
    }

    return enhanced
  }

  public async beautifyFeatures(
    faceData: FaceData,
    image: Buffer
  ): Promise<Buffer> {
    // Beautify features with moderate parameters
    const enhanced = await ImageEnhancementUtil.beautifyFeatures(
      image,
      faceData,
      {
        clarity: 0.3,
        vibrancy: 0.2,
        toneBalance: 0.4,
      }
    )

    // Validate the enhancement
    const isValid = await ImageEnhancementUtil.validateEnhancement(
      image,
      enhanced
    )
    if (!isValid) {
      console.warn(
        "Feature enhancement exceeded safe bounds, returning original"
      )
      return image
    }

    return enhanced
  }

  public async preventStructuralChanges(
    operation: EditOperation
  ): Promise<boolean> {
    // List of operations that could cause structural changes
    const structuralOperations = ["resize", "crop", "distort", "warp", "swap"]

    // Block operations that could modify facial structure
    if (structuralOperations.includes(operation.type)) {
      throw new Error(
        `Operation type '${operation.type}' could cause structural changes and is not allowed`
      )
    }

    // For enhancement operations, validate boundaries
    if (operation.type === "enhance") {
      const validation = await this.validateEnhancementBoundaries(operation)
      if (!validation.isValid) {
        throw new Error(
          validation.reason ?? "Enhancement parameters are unsafe"
        )
      }
      return true
    }

    return true
  }

  public blockFaceSwap(operation: EditOperation): boolean {
    const params = operation.parameters as Record<string, unknown>

    if (
      operation.type === "swap" ||
      params.action === "swap" ||
      (Array.isArray(params.features) && params.features.includes("swap"))
    ) {
      throw new Error("Face swap operations are strictly prohibited")
    }
    return true
  }

  public async preventAgeModification(
    operation: EditOperation,
    image: Buffer
  ): Promise<boolean> {
    const params = operation.parameters as Record<string, unknown>

    // Check for direct age modification attempts
    if (
      params.age !== undefined ||
      params.aging !== undefined ||
      params.rejuvenate !== undefined ||
      params.yearsOlder !== undefined ||
      params.yearsYounger !== undefined
    ) {
      throw new Error("Age modification is strictly prohibited")
    }

    // For operations on facial features that could affect perceived age
    if (operation.region === "face") {
      // Detect faces in the image
      const faces = await this.detectFaces(image)

      for (const face of faces) {
        // Validate against age-affecting modifications
        const validation = await this.validateEnhancementBoundaries(operation)
        if (!validation.isValid) {
          return false
        }
      }
    }

    return true
  }
}

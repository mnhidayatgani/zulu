/**
 * Face Protection Processing API
 * POST /api/face-protection/process
 * Applies blur/protection to detected faces in images
 */

import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"
export const maxDuration = 30
export const dynamic = "force-dynamic"

interface ProcessRequest {
  blurType?: "gaussian" | "pixelate" | "box"
  strength?: number // 1-10
  autoDetect?: boolean
  preserveOriginal?: boolean
}

interface ProcessResponse {
  success: boolean
  processedImage?: string // base64
  facesDetected: number
  processingTime: number
  blurSettings: {
    type: string
    strength: number
  }
  error?: string
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const startTime = Date.now()

  try {
    // Parse multipart form data
    const formData = await request.formData()
    const file = formData.get("image") as File | null
    const optionsStr = formData.get("options") as string | null

    if (!file) {
      return NextResponse.json<ProcessResponse>(
        {
          success: false,
          facesDetected: 0,
          processingTime: 0,
          blurSettings: { type: "gaussian", strength: 5 },
          error: "No image file provided",
        },
        { status: 400 }
      )
    }

    // Parse options
    const options: ProcessRequest = optionsStr ? JSON.parse(optionsStr) : {}

    const blurType = options.blurType ?? "gaussian"
    const strength = Math.min(10, Math.max(1, options.strength ?? 5))
    const autoDetect = options.autoDetect ?? true

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json<ProcessResponse>(
        {
          success: false,
          facesDetected: 0,
          processingTime: 0,
          blurSettings: { type: blurType, strength },
          error: "Invalid file type. Please upload an image.",
        },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json<ProcessResponse>(
        {
          success: false,
          facesDetected: 0,
          processingTime: 0,
          blurSettings: { type: blurType, strength },
          error: "File size too large. Maximum 10MB allowed.",
        },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Dynamic imports to avoid build-time TensorFlow loading
    const { FaceDetectionUtil } = await import(
      "@/lib/face-protection/face-detection-util"
    )
    const { BlurProcessor } = await import(
      "@/lib/face-protection/core/blur-processor"
    )

    // Detect faces
    let faces: Awaited<
      ReturnType<typeof FaceDetectionUtil.prototype.detectFaces>
    > = []
    if (autoDetect) {
      const detector = await FaceDetectionUtil.getInstance()
      faces = await detector.detectFaces(buffer)
    }

    // Apply blur to faces
    let processedBuffer: Buffer = buffer
    if (faces.length > 0) {
      processedBuffer = await BlurProcessor.blurFaces(buffer, faces, {
        type: blurType,
        strength,
      })
    }

    // Convert to base64
    const base64Image = processedBuffer.toString("base64")
    const mimeType = file.type
    const dataUrl = `data:${mimeType};base64,${base64Image}`

    const processingTime = Date.now() - startTime

    return NextResponse.json<ProcessResponse>({
      success: true,
      processedImage: dataUrl,
      facesDetected: faces.length,
      processingTime,
      blurSettings: {
        type: blurType,
        strength,
      },
    })
  } catch (error) {
    console.error("Face protection processing error:", error)

    const processingTime = Date.now() - startTime

    return NextResponse.json<ProcessResponse>(
      {
        success: false,
        facesDetected: 0,
        processingTime,
        blurSettings: { type: "gaussian", strength: 5 },
        error:
          error instanceof Error ? error.message : "Failed to process image",
      },
      { status: 500 }
    )
  }
}

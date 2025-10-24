/**
 * Face Detection API
 * POST /api/face-protection/detect
 * Detects faces in uploaded images
 */

import { NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"
export const maxDuration = 30
export const dynamic = "force-dynamic"

interface DetectionResponse {
  success: boolean
  faces: Array<{
    boundingBox: {
      x: number
      y: number
      width: number
      height: number
    }
    confidence: number
    landmarks: Array<{
      x: number
      y: number
      type: string
    }>
  }>
  count: number
  processingTime: number
  error?: string
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const startTime = Date.now()

  try {
    // Parse multipart form data
    const formData = await request.formData()
    const file = formData.get("image") as File | null

    if (!file) {
      return NextResponse.json<DetectionResponse>(
        {
          success: false,
          faces: [],
          count: 0,
          processingTime: 0,
          error: "No image file provided",
        },
        { status: 400 }
      )
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json<DetectionResponse>(
        {
          success: false,
          faces: [],
          count: 0,
          processingTime: 0,
          error: "Invalid file type. Please upload an image.",
        },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json<DetectionResponse>(
        {
          success: false,
          faces: [],
          count: 0,
          processingTime: 0,
          error: "File size too large. Maximum 10MB allowed.",
        },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Dynamic import to avoid build-time TensorFlow loading
    const { FaceDetectionUtil } = await import(
      "@/lib/face-protection/face-detection-util"
    )

    // Initialize face detection
    const detector = await FaceDetectionUtil.getInstance()
    const faces = await detector.detectFaces(buffer)

    const processingTime = Date.now() - startTime

    return NextResponse.json<DetectionResponse>({
      success: true,
      faces: faces.map((face) => ({
        boundingBox: face.boundingBox,
        confidence: face.confidence,
        landmarks: face.landmarks.map((lm) => ({
          x: lm.x,
          y: lm.y,
          type: lm.type,
        })),
      })),
      count: faces.length,
      processingTime,
    })
  } catch (error) {
    console.error("Face detection error:", error)

    const processingTime = Date.now() - startTime

    return NextResponse.json<DetectionResponse>(
      {
        success: false,
        faces: [],
        count: 0,
        processingTime,
        error:
          error instanceof Error
            ? error.message
            : "Failed to detect faces in image",
      },
      { status: 500 }
    )
  }
}

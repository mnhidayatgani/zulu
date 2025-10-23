"use client"

/**
 * Face Protection Preview Canvas
 * Shows image preview with detected face bounding boxes
 */
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useEffect, useRef, useState } from "react"

interface DetectedFace {
  boundingBox: {
    x: number
    y: number
    width: number
    height: number
  }
  confidence: number
}

interface FaceProtectionPreviewProps {
  imageUrl: string | null
  faces?: DetectedFace[]
  showBoundingBoxes?: boolean
  className?: string
}

export function FaceProtectionPreview({
  imageUrl,
  faces = [],
  showBoundingBoxes = true,
  className,
}: FaceProtectionPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [imageLoaded, setImageLoaded] = useState(false)

  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      // Set canvas size to match image
      canvas.width = img.width
      canvas.height = img.height

      // Draw image
      ctx.drawImage(img, 0, 0)

      // Draw bounding boxes if enabled
      if (showBoundingBoxes && faces.length > 0) {
        faces.forEach((face) => {
          drawBoundingBox(ctx, face)
        })
      }

      setImageLoaded(true)
    }

    img.src = imageUrl
  }, [imageUrl, faces, showBoundingBoxes])

  const drawBoundingBox = (
    ctx: CanvasRenderingContext2D,
    face: DetectedFace
  ) => {
    const { x, y, width, height } = face.boundingBox
    const confidence = face.confidence

    // Draw box
    ctx.strokeStyle = confidence > 0.8 ? "#10b981" : "#f59e0b"
    ctx.lineWidth = 3
    ctx.strokeRect(x, y, width, height)

    // Draw confidence label
    ctx.fillStyle = ctx.strokeStyle
    ctx.font = "14px sans-serif"
    const label = `${Math.round(confidence * 100)}%`
    const labelWidth = ctx.measureText(label).width

    // Background for text
    ctx.fillRect(x, y - 24, labelWidth + 10, 20)

    // Text
    ctx.fillStyle = "#ffffff"
    ctx.fillText(label, x + 5, y - 9)
  }

  if (!imageUrl) {
    return (
      <Card className={cn("flex items-center justify-center p-8", className)}>
        <div className="text-muted-foreground text-center">
          <p>No image to preview</p>
          <p className="text-sm">Upload an image to see face detection</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className={cn("overflow-hidden", className)}>
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="h-auto w-full"
          style={{ display: imageLoaded ? "block" : "none" }}
        />
        {!imageLoaded && (
          <div className="flex items-center justify-center p-8">
            <div className="text-muted-foreground animate-pulse">
              Loading preview...
            </div>
          </div>
        )}
        {faces.length > 0 && showBoundingBoxes && (
          <div className="bg-background/90 absolute top-2 right-2 rounded-full px-3 py-1 text-sm font-medium">
            {faces.length} face{faces.length !== 1 ? "s" : ""} detected
          </div>
        )}
      </div>
    </Card>
  )
}

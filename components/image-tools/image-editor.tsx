"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ImagePreset } from "@/lib/image-tools/types"
import { Download, Upload, Wand2 } from "lucide-react"
import { useEffect, useState } from "react"
import { ImageComparison } from "./image-comparison"

export function ImageEditor() {
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const [processedImage, setProcessedImage] = useState<string | null>(null)
  const [presets, setPresets] = useState<ImagePreset[]>([])
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // Manual adjustments
  const [brightness, setBrightness] = useState(0)
  const [contrast, setContrast] = useState(0)
  const [saturation, setSaturation] = useState(0)
  const [quality, setQuality] = useState(85)

  // Load presets
  useEffect(() => {
    fetch("/api/image-tools/presets")
      .then((res) => res.json())
      .then((data) => setPresets(data.presets))
      .catch((err) => console.error("Failed to load presets:", err))
  }, [])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result as string
      setOriginalImage(base64)
      setProcessedImage(null)
      setSelectedPreset(null)
      // Reset adjustments
      setBrightness(0)
      setContrast(0)
      setSaturation(0)
    }
    reader.readAsDataURL(file)
  }

  const applyPreset = async (presetId: string) => {
    if (!originalImage) return

    setIsProcessing(true)
    setSelectedPreset(presetId)

    try {
      // Extract base64 data (remove data:image/...;base64, prefix)
      const base64Data = originalImage.includes(",")
        ? originalImage.split(",")[1]
        : originalImage

      const response = await fetch("/api/image-tools/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Data,
          preset: presetId,
          quality,
        }),
      })

      const data = await response.json()

      if (response.ok && data.data) {
        // API returns { data: "data:image/...;base64,...", format, width, height }
        setProcessedImage(data.data)
      } else {
        console.error("Processing failed:", data.error || "Unknown error")
        alert(`Failed to process image: ${data.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Failed to process image:", error)
      alert("Failed to process image. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const applyManualAdjustments = async () => {
    if (!originalImage) return

    setIsProcessing(true)

    try {
      // Extract base64 data (remove data:image/...;base64, prefix)
      const base64Data = originalImage.includes(",")
        ? originalImage.split(",")[1]
        : originalImage

      const response = await fetch("/api/image-tools/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Data,
          operations: [
            {
              type: "adjust",
              params: {
                brightness,
                contrast,
                saturation,
              },
            },
          ],
          quality,
        }),
      })

      const data = await response.json()

      if (response.ok && data.data) {
        setProcessedImage(data.data)
      } else {
        console.error("Processing failed:", data.error || "Unknown error")
        alert(`Failed to process image: ${data.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Failed to process image:", error)
      alert("Failed to process image. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const downloadImage = () => {
    if (!processedImage) return

    const link = document.createElement("a")
    link.href = processedImage
    link.download = `edited-image-${Date.now()}.jpg`
    link.click()
  }

  const presetsByCategory = presets.reduce(
    (acc, preset) => {
      if (!acc[preset.category]) acc[preset.category] = []
      acc[preset.category].push(preset)
      return acc
    },
    {} as Record<string, ImagePreset[]>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Left Panel - Upload & Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Image Editor</CardTitle>
          <CardDescription>
            Upload an image and apply presets or manual adjustments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Upload Button */}
          {!originalImage && (
            <div className="border-border flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-12">
              <Upload className="text-muted-foreground h-12 w-12" />
              <div className="text-center">
                <p className="font-medium">Upload an image</p>
                <p className="text-muted-foreground text-sm">
                  JPG, PNG, WebP up to 10MB
                </p>
              </div>
              <Button asChild>
                <label htmlFor="image-upload" className="cursor-pointer">
                  Choose File
                </label>
              </Button>
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>
          )}

          {/* Image Comparison */}
          {originalImage && (
            <div className="space-y-4">
              {processedImage ? (
                <ImageComparison
                  beforeImage={originalImage}
                  afterImage={processedImage}
                />
              ) : (
                <img
                  src={originalImage}
                  alt="Original"
                  className="border-border w-full rounded-lg border"
                />
              )}

              <div className="flex gap-2">
                <Button variant="outline" asChild className="flex-1">
                  <label htmlFor="image-upload-2" className="cursor-pointer">
                    <Upload className="mr-2 h-4 w-4" />
                    Change Image
                  </label>
                </Button>
                <input
                  id="image-upload-2"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                {processedImage && (
                  <Button onClick={downloadImage} className="flex-1">
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right Panel - Controls */}
      {originalImage && (
        <Card>
          <CardHeader>
            <CardTitle>Adjustments</CardTitle>
            <CardDescription>
              Choose a preset or manually adjust the image
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="presets">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="presets">
                  <Wand2 className="mr-2 h-4 w-4" />
                  Presets
                </TabsTrigger>
                <TabsTrigger value="manual">Manual</TabsTrigger>
              </TabsList>

              {/* Presets Tab */}
              <TabsContent value="presets" className="space-y-4">
                <ScrollArea className="h-[500px] pr-4">
                  {Object.entries(presetsByCategory).map(
                    ([category, categoryPresets]) => (
                      <div key={category} className="mb-6">
                        <h3 className="mb-3 text-sm font-semibold capitalize">
                          {category}
                        </h3>
                        <div className="grid gap-2">
                          {categoryPresets.map((preset) => (
                            <Button
                              key={preset.id}
                              variant={
                                selectedPreset === preset.id
                                  ? "default"
                                  : "outline"
                              }
                              className="justify-start"
                              onClick={() => applyPreset(preset.id)}
                              disabled={isProcessing}
                            >
                              <span className="flex-1 text-left">
                                {preset.name}
                              </span>
                              {selectedPreset === preset.id && (
                                <Badge variant="secondary">Applied</Badge>
                              )}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </ScrollArea>
              </TabsContent>

              {/* Manual Tab */}
              <TabsContent value="manual" className="space-y-6">
                {/* Brightness */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Brightness</Label>
                    <span className="text-muted-foreground text-sm">
                      {brightness}
                    </span>
                  </div>
                  <Slider
                    min={-100}
                    max={100}
                    step={1}
                    value={[brightness]}
                    onValueChange={([v]) => setBrightness(v)}
                  />
                </div>

                {/* Contrast */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Contrast</Label>
                    <span className="text-muted-foreground text-sm">
                      {contrast}
                    </span>
                  </div>
                  <Slider
                    min={-100}
                    max={100}
                    step={1}
                    value={[contrast]}
                    onValueChange={([v]) => setContrast(v)}
                  />
                </div>

                {/* Saturation */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Saturation</Label>
                    <span className="text-muted-foreground text-sm">
                      {saturation}
                    </span>
                  </div>
                  <Slider
                    min={-100}
                    max={100}
                    step={1}
                    value={[saturation]}
                    onValueChange={([v]) => setSaturation(v)}
                  />
                </div>

                {/* Quality */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Quality</Label>
                    <span className="text-muted-foreground text-sm">
                      {quality}%
                    </span>
                  </div>
                  <Slider
                    min={1}
                    max={100}
                    step={1}
                    value={[quality]}
                    onValueChange={([v]) => setQuality(v)}
                  />
                </div>

                <Button
                  onClick={applyManualAdjustments}
                  disabled={isProcessing}
                  className="w-full"
                >
                  {isProcessing ? "Processing..." : "Apply Adjustments"}
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

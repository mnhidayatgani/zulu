/**
 * Photography Studio Component
 * Main interface for image generation with professional photography controls
 */

"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { ProviderType } from "@/lib/photography/providers/config"
import {
  AlertCircle,
  Camera,
  Download,
  Image as ImageIcon,
  Loader2,
} from "lucide-react"
import { useEffect, useState } from "react"
import { PhotographyPromptBuilder } from "./photography-prompt-builder"

interface Provider {
  id: ProviderType
  name: string
  description: string
  available: boolean
}

interface PhotographyStudioProps {
  initialPrompt?: string
  onImageGenerated?: (imageUrl: string, prompt: string) => void
}

export function PhotographyStudio({
  initialPrompt = "",
  onImageGenerated,
}: PhotographyStudioProps = {}) {
  const [prompt, setPrompt] = useState(initialPrompt)
  const [provider, setProvider] = useState<ProviderType | "">("")
  const [quality, setQuality] = useState<"standard" | "hd">("hd")
  const [size, setSize] = useState<"1024x1024" | "1024x1792" | "1792x1024">(
    "1024x1024"
  )
  const [style, setStyle] = useState<"natural" | "vivid">("natural")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(
    null
  )
  const [revisedPrompt, setRevisedPrompt] = useState<string | null>(null)
  const [providers, setProviders] = useState<Provider[]>([])
  const [error, setError] = useState<string | null>(null)

  // Update prompt when initialPrompt changes
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setPrompt(initialPrompt)
    }
  }, [initialPrompt])

  // Fetch available providers
  useEffect(() => {
    async function fetchProviders() {
      try {
        const response = await fetch("/api/photography/providers")
        const data = await response.json()

        if (data.success && data.providers) {
          setProviders(data.providers)

          // Set default provider
          if (data.defaultProvider) {
            setProvider(data.defaultProvider)
          }
        }
      } catch (err) {
        console.error("Failed to fetch providers:", err)
        setError("Failed to load providers. Please refresh the page.")
      }
    }

    fetchProviders()
  }, [])

  const handleGenerate = async () => {
    if (!prompt || !prompt.trim()) {
      toast({
        title: "Missing Prompt",
        description: "Please enter a description of what you want to generate",
        status: "error",
      })
      return
    }

    if (!provider) {
      toast({
        title: "No Provider Selected",
        description: "Please select an image generation provider",
        status: "error",
      })
      return
    }

    setIsGenerating(true)
    setError(null)
    setGeneratedImageUrl(null)
    setRevisedPrompt(null)

    try {
      const response = await fetch("/api/photography/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          provider,
          quality,
          size,
          style,
        }),
      })

      const data = await response.json()

      if (data.success && data.imageUrl) {
        setGeneratedImageUrl(data.imageUrl)
        setRevisedPrompt(data.revisedPrompt || null)

        toast({
          title: "Image Generated!",
          description: "Your professional photography image is ready",
        })

        // Callback if provided (for chat integration)
        if (onImageGenerated) {
          onImageGenerated(data.imageUrl, prompt.trim())
        }
      } else {
        const errorMessage = data.error || "Failed to generate image"
        setError(errorMessage)

        toast({
          title: "Generation Failed",
          description: errorMessage,
          status: "error",
        })
      }
    } catch (err) {
      console.error("Generation error:", err)
      const errorMessage =
        err instanceof Error ? err.message : "Network error occurred"
      setError(errorMessage)

      toast({
        title: "Error",
        description: errorMessage,
        status: "error",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = async () => {
    if (!generatedImageUrl) return

    try {
      const response = await fetch(generatedImageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `zulu-photography-${Date.now()}.png`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: "Download Started",
        description: "Your image is being downloaded",
      })
    } catch (err) {
      console.error("Download error:", err)
      toast({
        title: "Download Failed",
        description:
          "Failed to download image. Please try right-clicking and saving.",
        status: "error",
      })
    }
  }

  return (
    <div className="container mx-auto max-w-7xl p-6">
      <div className="mb-8">
        <h1 className="mb-2 flex items-center gap-2 text-3xl font-bold">
          <Camera className="h-8 w-8" />
          Photography Studio
        </h1>
        <p className="text-muted-foreground">
          Generate professional photography-style images with AI
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Panel - Controls */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Image Generation</CardTitle>
              <CardDescription>
                Configure your photography settings and generate images
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Tabs defaultValue="prompt" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="prompt">Free Prompt</TabsTrigger>
                  <TabsTrigger value="builder">Prompt Builder</TabsTrigger>
                </TabsList>

                <TabsContent value="prompt" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="prompt">Prompt</Label>
                    <Textarea
                      id="prompt"
                      placeholder="e.g., Professional portrait photography: businessman in suit, natural window light, 85mm f/1.8, warm mood"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      rows={6}
                    />
                    <p className="text-muted-foreground text-xs">
                      Describe what you want to generate. Include photography
                      terms like camera settings, lighting, and mood.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="builder">
                  <PhotographyPromptBuilder
                    value={prompt}
                    onChange={setPrompt}
                  />
                </TabsContent>
              </Tabs>

              {/* Provider Selection */}
              <div className="space-y-2">
                <Label>Provider</Label>
                <Select
                  value={provider}
                  onValueChange={(value) => setProvider(value as ProviderType)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((p) => (
                      <SelectItem
                        key={p.id}
                        value={p.id}
                        disabled={!p.available}
                      >
                        {p.name} {!p.available && "(Not configured)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Size Selection */}
              <div className="space-y-2">
                <Label>Size</Label>
                <Select
                  value={size}
                  onValueChange={(value) =>
                    setSize(value as "1024x1024" | "1024x1792" | "1792x1024")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1024x1024">
                      Square (1024x1024)
                    </SelectItem>
                    <SelectItem value="1024x1792">
                      Portrait (1024x1792)
                    </SelectItem>
                    <SelectItem value="1792x1024">
                      Landscape (1792x1024)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Quality Selection */}
              <div className="space-y-2">
                <Label>Quality</Label>
                <Select
                  value={quality}
                  onValueChange={(value) =>
                    setQuality(value as "standard" | "hd")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="hd">HD (Higher Quality)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Style Selection */}
              <div className="space-y-2">
                <Label>Style</Label>
                <Select
                  value={style}
                  onValueChange={(value) =>
                    setStyle(value as "natural" | "vivid")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="natural">
                      Natural (Photorealistic)
                    </SelectItem>
                    <SelectItem value="vivid">Vivid (Dramatic)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt || !provider}
                className="w-full"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <ImageIcon className="mr-2 h-4 w-4" />
                    Generate Image
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Preview */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>
                Your generated image will appear here
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="border-destructive bg-destructive/10 text-destructive mb-4 rounded-md border p-3 text-sm">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4" />
                    <div>{error}</div>
                  </div>
                </div>
              )}

              {isGenerating && (
                <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed">
                  <div className="text-center">
                    <Loader2 className="text-muted-foreground mx-auto h-12 w-12 animate-spin" />
                    <p className="text-muted-foreground mt-4 text-sm">
                      Generating your image...
                    </p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      This may take 10-30 seconds
                    </p>
                  </div>
                </div>
              )}

              {!isGenerating && !generatedImageUrl && !error && (
                <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed">
                  <div className="text-center">
                    <ImageIcon className="text-muted-foreground mx-auto h-12 w-12" />
                    <p className="text-muted-foreground mt-4 text-sm">
                      No image generated yet
                    </p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      Configure settings and click Generate
                    </p>
                  </div>
                </div>
              )}

              {generatedImageUrl && (
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-lg border">
                    <img
                      src={generatedImageUrl}
                      alt="Generated photography"
                      className="h-auto w-full"
                    />
                  </div>

                  {revisedPrompt && (
                    <div className="bg-muted rounded-md border p-3 text-sm">
                      <strong>AI Revised Prompt:</strong> {revisedPrompt}
                    </div>
                  )}

                  <Button
                    onClick={handleDownload}
                    className="w-full"
                    variant="outline"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Image
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

/**
 * Photography Prompt Builder
 * Helps users build professional photography prompts with presets
 */

"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  CAMERA_PRESETS,
  LIGHTING_PRESETS,
  PHOTOGRAPHY_STYLES,
  type PhotographyStyleKey,
} from "@/lib/photography/providers/config"
import { buildPhotographyPrompt } from "@/lib/photography/providers/dalle"
import { Camera, Sparkles, Sun, Wand2 } from "lucide-react"
import { useState } from "react"

export interface PromptBuilderProps {
  value: string
  onChange: (prompt: string) => void
}

export function PhotographyPromptBuilder({
  value,
  onChange,
}: PromptBuilderProps) {
  const [subject, setSubject] = useState("")
  const [selectedStyle, setSelectedStyle] = useState<PhotographyStyleKey | "">(
    ""
  )
  const [selectedCamera, setSelectedCamera] = useState("")
  const [selectedLighting, setSelectedLighting] = useState("")
  const [mood, setMood] = useState("")
  const [environment, setEnvironment] = useState("")

  const handleApplyPreset = () => {
    if (!subject) {
      onChange("Please describe your subject first")
      return
    }

    const stylePreset = selectedStyle
      ? PHOTOGRAPHY_STYLES[selectedStyle]
      : undefined
    const cameraPreset = selectedCamera
      ? CAMERA_PRESETS[selectedCamera as keyof typeof CAMERA_PRESETS]
      : undefined

    const prompt = buildPhotographyPrompt({
      subject,
      style: stylePreset?.name,
      lighting:
        selectedLighting || stylePreset?.defaultSettings.lighting || undefined,
      camera: cameraPreset
        ? {
            focalLength:
              "focalLength" in cameraPreset
                ? cameraPreset.focalLength
                : undefined,
            aperture: cameraPreset.aperture,
          }
        : stylePreset?.defaultSettings.camera,
      mood: mood || stylePreset?.defaultSettings.mood,
      environment:
        environment ||
        (stylePreset && "environment" in stylePreset.defaultSettings
          ? stylePreset.defaultSettings.environment
          : undefined),
    })

    onChange(prompt)
  }

  const handleQuickPreset = (style: PhotographyStyleKey) => {
    setSelectedStyle(style)
    const preset = PHOTOGRAPHY_STYLES[style]

    // Auto-apply if subject is already set
    if (subject) {
      const prompt = buildPhotographyPrompt({
        subject,
        style: preset.name,
        lighting: preset.defaultSettings.lighting,
        camera: preset.defaultSettings.camera,
        mood: preset.defaultSettings.mood,
        environment:
          "environment" in preset.defaultSettings
            ? preset.defaultSettings.environment
            : undefined,
      })
      onChange(prompt)
    }
  }

  return (
    <div className="space-y-4">
      {/* Quick Style Presets */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          Quick Style Presets
        </Label>
        <div className="flex flex-wrap gap-2">
          {Object.entries(PHOTOGRAPHY_STYLES).map(([key, style]) => (
            <Badge
              key={key}
              variant={selectedStyle === key ? "default" : "outline"}
              className="hover:bg-primary/20 cursor-pointer"
              onClick={() => handleQuickPreset(key as PhotographyStyleKey)}
            >
              {style.name}
            </Badge>
          ))}
        </div>
      </div>

      {/* Subject Input */}
      <div className="space-y-2">
        <Label htmlFor="subject">Subject *</Label>
        <Textarea
          id="subject"
          placeholder="e.g., businessman in suit, luxury watch, model in red dress..."
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          rows={2}
        />
      </div>

      {/* Style Selection */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Camera className="h-4 w-4" />
          Photography Style
        </Label>
        <Select
          value={selectedStyle}
          onValueChange={(value) =>
            setSelectedStyle(value as PhotographyStyleKey)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select style (optional)" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PHOTOGRAPHY_STYLES).map(([key, style]) => (
              <SelectItem key={key} value={key}>
                {style.name} - {style.description}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Camera Preset */}
      <div className="space-y-2">
        <Label>Camera Settings</Label>
        <Select value={selectedCamera} onValueChange={setSelectedCamera}>
          <SelectTrigger>
            <SelectValue placeholder="Select camera preset (optional)" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(CAMERA_PRESETS).map(([key, preset]) => (
              <SelectItem key={key} value={key}>
                {preset.name} - {preset.description}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Lighting */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Sun className="h-4 w-4" />
          Lighting
        </Label>
        <Select value={selectedLighting} onValueChange={setSelectedLighting}>
          <SelectTrigger>
            <SelectValue placeholder="Select lighting (optional)" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(LIGHTING_PRESETS).map(([key, value]) => (
              <SelectItem key={key} value={value}>
                {key.replace(/-/g, " ").toUpperCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Environment */}
      <div className="space-y-2">
        <Label>Environment</Label>
        <Textarea
          placeholder="e.g., urban street, studio with white background, nature park..."
          value={environment}
          onChange={(e) => setEnvironment(e.target.value)}
          rows={2}
        />
      </div>

      {/* Mood */}
      <div className="space-y-2">
        <Label>Mood</Label>
        <Textarea
          placeholder="e.g., professional, warm and inviting, dramatic, serene..."
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          rows={2}
        />
      </div>

      {/* Apply Button */}
      <Button
        onClick={handleApplyPreset}
        disabled={!subject}
        className="w-full"
      >
        <Wand2 className="mr-2 h-4 w-4" />
        Build Photography Prompt
      </Button>

      {/* Current Prompt Display */}
      {value && (
        <div className="rounded-md border p-3 text-sm">
          <Label className="mb-2 block">Generated Prompt:</Label>
          <p className="text-muted-foreground">{value}</p>
        </div>
      )}
    </div>
  )
}

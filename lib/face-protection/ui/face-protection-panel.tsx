"use client"

/**
 * Face Protection Panel Component
 * Main UI for face detection and blur controls
 */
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
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Loader2, ScanFace, Shield } from "lucide-react"
import { useCallback, useState } from "react"

export interface FaceProtectionSettings {
  enabled: boolean
  blurType: "gaussian" | "pixelate" | "box"
  strength: number
  autoDetect: boolean
}

interface FaceProtectionPanelProps {
  settings: FaceProtectionSettings
  onSettingsChange: (settings: FaceProtectionSettings) => void
  onProcessImage?: () => void
  isProcessing?: boolean
  facesDetected?: number
}

export function FaceProtectionPanel({
  settings,
  onSettingsChange,
  onProcessImage,
  isProcessing = false,
  facesDetected,
}: FaceProtectionPanelProps) {
  const [localSettings, setLocalSettings] = useState(settings)

  const updateSetting = useCallback(
    <K extends keyof FaceProtectionSettings>(
      key: K,
      value: FaceProtectionSettings[K]
    ) => {
      const newSettings = { ...localSettings, [key]: value }
      setLocalSettings(newSettings)
      onSettingsChange(newSettings)
    },
    [localSettings, onSettingsChange]
  )

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            <CardTitle>Face Protection</CardTitle>
          </div>
          <Switch
            checked={localSettings.enabled}
            onCheckedChange={(checked) => updateSetting("enabled", checked)}
          />
        </div>
        <CardDescription>
          Automatically detect and blur faces before sending images
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Auto Detection */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Auto-detect faces</Label>
            <p className="text-muted-foreground text-sm">
              Automatically find faces in images
            </p>
          </div>
          <Switch
            checked={localSettings.autoDetect}
            onCheckedChange={(checked) => updateSetting("autoDetect", checked)}
            disabled={!localSettings.enabled}
          />
        </div>

        {/* Blur Type */}
        <div className="space-y-2">
          <Label>Blur Type</Label>
          <Select
            value={localSettings.blurType}
            onValueChange={(value) =>
              updateSetting(
                "blurType",
                value as FaceProtectionSettings["blurType"]
              )
            }
            disabled={!localSettings.enabled}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gaussian">Gaussian Blur</SelectItem>
              <SelectItem value="pixelate">Pixelation</SelectItem>
              <SelectItem value="box">Box Blur (Fast)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-muted-foreground text-xs">
            {localSettings.blurType === "gaussian" &&
              "Smooth, natural-looking blur"}
            {localSettings.blurType === "pixelate" &&
              "Mosaic pixelation effect"}
            {localSettings.blurType === "box" &&
              "Quick processing, lower quality"}
          </p>
        </div>

        {/* Blur Strength */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Blur Strength</Label>
            <span className="text-sm font-medium">
              {localSettings.strength}/10
            </span>
          </div>
          <Slider
            value={[localSettings.strength]}
            onValueChange={([value]: number[]) =>
              updateSetting("strength", value)
            }
            min={1}
            max={10}
            step={1}
            disabled={!localSettings.enabled}
            className="w-full"
          />
          <div className="text-muted-foreground flex justify-between text-xs">
            <span>Subtle</span>
            <span>Strong</span>
          </div>
        </div>

        {/* Process Button & Status */}
        {onProcessImage && (
          <div className="space-y-2 pt-2">
            <Button
              onClick={onProcessImage}
              disabled={!localSettings.enabled || isProcessing}
              className="w-full"
              variant="default"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <ScanFace className="mr-2 h-4 w-4" />
                  Detect & Protect Faces
                </>
              )}
            </Button>

            {facesDetected !== undefined && facesDetected > 0 && (
              <p className="text-muted-foreground text-center text-sm">
                {facesDetected} face{facesDetected !== 1 ? "s" : ""} detected
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Photography Providers API
 * GET /api/photography/providers
 *
 * Returns list of available image generation providers
 */

import {
  CAMERA_PRESETS,
  getAvailableProviders,
  getDefaultProvider,
  LIGHTING_PRESETS,
  PHOTOGRAPHY_STYLES,
} from "@/lib/photography/providers/config"
import { NextResponse } from "next/server"

export async function GET(): Promise<NextResponse> {
  const availableProviders = getAvailableProviders()
  const defaultProvider = getDefaultProvider()

  return NextResponse.json({
    success: true,
    providers: availableProviders,
    defaultProvider,
    presets: {
      styles: PHOTOGRAPHY_STYLES,
      camera: CAMERA_PRESETS,
      lighting: LIGHTING_PRESETS,
    },
  })
}

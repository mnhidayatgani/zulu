import { getPresetById, IMAGE_PRESETS } from "@/lib/image-tools/presets"
import { NextResponse } from "next/server"

/**
 * GET /api/image-tools/presets
 * Returns all image processing presets or a specific preset by ID
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")
    const category = searchParams.get("category")

    // Get specific preset by ID
    if (id) {
      const preset = getPresetById(id)
      if (!preset) {
        return NextResponse.json({ error: "Preset not found" }, { status: 404 })
      }
      return NextResponse.json({ preset })
    }

    // Filter by category
    let presets = IMAGE_PRESETS
    if (category) {
      presets = presets.filter((p) => p.category === category)
    }

    return NextResponse.json({ presets, count: presets.length })
  } catch (error) {
    console.error("Error in GET /api/image-tools/presets:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

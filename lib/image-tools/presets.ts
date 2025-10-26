import type { ImagePreset } from "./types"

/**
 * Predefined image processing presets
 */
export const IMAGE_PRESETS: ImagePreset[] = [
  // Social Media Presets
  {
    id: "instagram-post",
    name: "Instagram Post",
    description: "Square 1:1 format optimized for Instagram feed",
    category: "social",
    operations: [
      {
        type: "resize",
        options: {
          width: 1080,
          height: 1080,
          mode: "cover",
        },
      },
      {
        type: "adjust",
        options: {
          saturation: 10,
          contrast: 5,
        },
      },
    ],
  },
  {
    id: "instagram-story",
    name: "Instagram Story",
    description: "9:16 vertical format for Instagram Stories",
    category: "social",
    operations: [
      {
        type: "resize",
        options: {
          width: 1080,
          height: 1920,
          mode: "cover",
        },
      },
    ],
  },
  {
    id: "twitter-post",
    name: "Twitter Post",
    description: "16:9 format optimized for Twitter",
    category: "social",
    operations: [
      {
        type: "resize",
        options: {
          width: 1200,
          height: 675,
          mode: "cover",
        },
      },
    ],
  },

  // Web Presets
  {
    id: "web-hero",
    name: "Web Hero Image",
    description: "Large hero image for website headers",
    category: "web",
    operations: [
      {
        type: "resize",
        options: {
          width: 1920,
          height: 1080,
          mode: "cover",
        },
      },
    ],
  },
  {
    id: "web-thumbnail",
    name: "Web Thumbnail",
    description: "Small thumbnail for listings and grids",
    category: "web",
    operations: [
      {
        type: "resize",
        options: {
          width: 400,
          height: 300,
          mode: "cover",
        },
      },
    ],
  },

  // Print Presets
  {
    id: "print-4x6",
    name: '4x6" Print',
    description: "Standard 4x6 inch photo print (300 DPI)",
    category: "print",
    operations: [
      {
        type: "resize",
        options: {
          width: 1800,
          height: 1200,
          mode: "cover",
        },
      },
    ],
  },
  {
    id: "print-5x7",
    name: '5x7" Print',
    description: "5x7 inch photo print (300 DPI)",
    category: "print",
    operations: [
      {
        type: "resize",
        options: {
          width: 2100,
          height: 1500,
          mode: "cover",
        },
      },
    ],
  },

  // Creative Filters
  {
    id: "vintage",
    name: "Vintage Look",
    description: "Warm vintage tone with reduced saturation",
    category: "creative",
    operations: [
      {
        type: "adjust",
        options: {
          saturation: -20,
          contrast: 10,
          brightness: -5,
        },
      },
      {
        type: "filter",
        options: {
          type: "sepia",
          intensity: 40,
        },
      },
    ],
  },
  {
    id: "black-white",
    name: "Black & White",
    description: "Classic black and white conversion",
    category: "creative",
    operations: [
      {
        type: "filter",
        options: {
          type: "grayscale",
        },
      },
      {
        type: "adjust",
        options: {
          contrast: 15,
        },
      },
    ],
  },
  {
    id: "vibrant",
    name: "Vibrant Colors",
    description: "Enhanced saturation and brightness",
    category: "creative",
    operations: [
      {
        type: "adjust",
        options: {
          saturation: 25,
          brightness: 5,
          contrast: 10,
        },
      },
    ],
  },
  {
    id: "soft-glow",
    name: "Soft Glow",
    description: "Subtle blur for dreamy effect",
    category: "creative",
    operations: [
      {
        type: "filter",
        options: {
          type: "blur",
          intensity: 15,
        },
      },
      {
        type: "adjust",
        options: {
          brightness: 10,
          saturation: -10,
        },
      },
    ],
  },
]

/**
 * Gets preset by ID
 */
export function getPresetById(id: string): ImagePreset | undefined {
  return IMAGE_PRESETS.find((preset) => preset.id === id)
}

/**
 * Gets presets by category
 */
export function getPresetsByCategory(
  category: "social" | "print" | "web" | "creative"
): ImagePreset[] {
  return IMAGE_PRESETS.filter((preset) => preset.category === category)
}

/**
 * Gets all preset categories
 */
export function getPresetCategories(): string[] {
  return Array.from(new Set(IMAGE_PRESETS.map((p) => p.category)))
}

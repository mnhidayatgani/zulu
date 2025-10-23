/**
 * Photography Provider Configuration
 * Manages multiple image generation providers
 */

export type ProviderType = "dalle" | "stability" | "replicate"

export interface ProviderConfig {
  id: ProviderType
  name: string
  description: string
  available: boolean
  capabilities: {
    textToImage: boolean
    imageToImage: boolean
    maxSize: string
    qualityOptions: string[]
    styleOptions: string[]
  }
  pricing: {
    standard: string
    hd?: string
  }
}

/**
 * Available image generation providers
 */
export const PROVIDERS: Record<ProviderType, ProviderConfig> = {
  dalle: {
    id: "dalle",
    name: "DALL-E 3",
    description: "OpenAI's DALL-E 3 - Best for photorealistic images",
    available: !!process.env.OPENAI_API_KEY,
    capabilities: {
      textToImage: true,
      imageToImage: false,
      maxSize: "1792x1024",
      qualityOptions: ["standard", "hd"],
      styleOptions: ["natural", "vivid"],
    },
    pricing: {
      standard: "$0.040 per image",
      hd: "$0.080 per image",
    },
  },
  stability: {
    id: "stability",
    name: "Stable Diffusion",
    description: "Stability AI - Flexible and customizable",
    available: !!process.env.STABILITY_API_KEY,
    capabilities: {
      textToImage: true,
      imageToImage: true,
      maxSize: "1024x1024",
      qualityOptions: ["standard"],
      styleOptions: ["photographic", "cinematic", "analog-film"],
    },
    pricing: {
      standard: "$0.002 per image",
    },
  },
  replicate: {
    id: "replicate",
    name: "Replicate",
    description: "Access to multiple models via Replicate",
    available: !!process.env.REPLICATE_API_TOKEN,
    capabilities: {
      textToImage: true,
      imageToImage: true,
      maxSize: "1024x1024",
      qualityOptions: ["standard", "high"],
      styleOptions: ["realistic", "artistic", "cinematic"],
    },
    pricing: {
      standard: "$0.001-0.01 per image (varies by model)",
    },
  },
}

/**
 * Get list of available providers
 */
export function getAvailableProviders(): ProviderConfig[] {
  return Object.values(PROVIDERS).filter((p) => p.available)
}

/**
 * Get a specific provider configuration
 */
export function getProvider(id: ProviderType): ProviderConfig | null {
  const provider = PROVIDERS[id]
  return provider?.available ? provider : null
}

/**
 * Check if any providers are available
 */
export function hasAvailableProviders(): boolean {
  return getAvailableProviders().length > 0
}

/**
 * Get the default provider (prioritize DALL-E if available)
 */
export function getDefaultProvider(): ProviderType | null {
  if (PROVIDERS.dalle.available) return "dalle"
  if (PROVIDERS.stability.available) return "stability"
  if (PROVIDERS.replicate.available) return "replicate"
  return null
}

/**
 * Photography style presets
 */
export const PHOTOGRAPHY_STYLES = {
  portrait: {
    name: "Portrait",
    description: "Professional portrait photography",
    defaultSettings: {
      lighting: "soft natural light",
      camera: {
        focalLength: "85mm",
        aperture: "f/1.8",
      },
      mood: "warm and inviting",
    },
  },
  product: {
    name: "Product",
    description: "Commercial product photography",
    defaultSettings: {
      lighting: "studio lighting with soft box",
      camera: {
        focalLength: "50mm",
        aperture: "f/8",
      },
      environment: "clean white background",
      mood: "professional and clean",
    },
  },
  fashion: {
    name: "Fashion",
    description: "Editorial fashion photography",
    defaultSettings: {
      lighting: "dramatic side lighting",
      camera: {
        focalLength: "70mm",
        aperture: "f/2.8",
      },
      mood: "bold and editorial",
    },
  },
  landscape: {
    name: "Landscape",
    description: "Scenic landscape photography",
    defaultSettings: {
      lighting: "golden hour natural light",
      camera: {
        focalLength: "24mm",
        aperture: "f/11",
      },
      mood: "majestic and serene",
    },
  },
  commercial: {
    name: "Commercial",
    description: "Commercial advertising photography",
    defaultSettings: {
      lighting: "professional studio lighting",
      camera: {
        focalLength: "50mm",
        aperture: "f/5.6",
      },
      mood: "polished and appealing",
    },
  },
  street: {
    name: "Street Photography",
    description: "Candid street photography",
    defaultSettings: {
      lighting: "natural ambient light",
      camera: {
        focalLength: "35mm",
        aperture: "f/5.6",
      },
      mood: "authentic and raw",
    },
  },
  architectural: {
    name: "Architectural",
    description: "Architectural and interior photography",
    defaultSettings: {
      lighting: "balanced natural and ambient light",
      camera: {
        focalLength: "24mm",
        aperture: "f/8",
      },
      mood: "clean and professional",
    },
  },
  food: {
    name: "Food",
    description: "Food and culinary photography",
    defaultSettings: {
      lighting: "soft diffused natural light",
      camera: {
        focalLength: "50mm",
        aperture: "f/2.8",
      },
      mood: "appetizing and inviting",
    },
  },
} as const

export type PhotographyStyleKey = keyof typeof PHOTOGRAPHY_STYLES

/**
 * Camera settings presets
 */
export const CAMERA_PRESETS = {
  "shallow-dof": {
    name: "Shallow Depth of Field",
    aperture: "f/1.4",
    description: "Blurred background, subject isolation",
  },
  "medium-dof": {
    name: "Medium Depth of Field",
    aperture: "f/5.6",
    description: "Balanced focus, versatile",
  },
  "deep-dof": {
    name: "Deep Depth of Field",
    aperture: "f/11",
    description: "Everything in focus, landscapes",
  },
  "portrait-lens": {
    name: "Portrait Lens",
    focalLength: "85mm",
    aperture: "f/1.8",
    description: "Classic portrait setup",
  },
  "wide-angle": {
    name: "Wide Angle",
    focalLength: "24mm",
    aperture: "f/8",
    description: "Expansive view, architecture",
  },
  telephoto: {
    name: "Telephoto",
    focalLength: "200mm",
    aperture: "f/4",
    description: "Distant subjects, compression",
  },
} as const

/**
 * Lighting presets
 */
export const LIGHTING_PRESETS = {
  "golden-hour": "golden hour natural light",
  "blue-hour": "blue hour twilight",
  "studio-softbox": "studio lighting with soft box",
  "natural-window": "soft natural window light",
  "dramatic-side": "dramatic side lighting",
  "rim-light": "rim lighting from behind",
  backlight: "backlight with fill",
  "studio-3-point": "three-point studio lighting",
  overcast: "soft overcast natural light",
  "direct-sun": "direct sunlight",
} as const

// ============================================================================
// Advanced Image Tools - TypeScript Types
// ============================================================================

export type ImageFormat = "jpeg" | "png" | "webp" | "avif"

export type ResizeMode = "cover" | "contain" | "fill" | "inside" | "outside"

export type FilterType =
  | "grayscale"
  | "sepia"
  | "blur"
  | "sharpen"
  | "invert"
  | "none"

export interface ImageDimensions {
  width: number
  height: number
}

export interface ResizeOptions {
  width?: number
  height?: number
  mode?: ResizeMode
  maintainAspectRatio?: boolean
}

export interface CropOptions {
  x: number
  y: number
  width: number
  height: number
}

export interface FilterOptions {
  type: FilterType
  intensity?: number // 0-100
}

export interface AdjustmentOptions {
  brightness?: number // -100 to 100
  contrast?: number // -100 to 100
  saturation?: number // -100 to 100
  hue?: number // 0-360
}

export interface ProcessImageInput {
  imageData: string // Base64 or URL
  operations: ImageOperation[]
  outputFormat?: ImageFormat
  quality?: number // 1-100
}

export interface ImageOperation {
  type: "resize" | "crop" | "filter" | "adjust" | "rotate" | "flip"
  options: any
}

export interface ProcessedImage {
  data: string // Base64
  format: ImageFormat
  width: number
  height: number
  size: number // bytes
  operations_applied: string[]
}

export interface ImagePreset {
  id: string
  name: string
  description: string
  operations: ImageOperation[]
  category: "social" | "print" | "web" | "creative"
}

export interface ComparisonView {
  before: string
  after: string
  sliderPosition: number // 0-100
}

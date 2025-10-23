export interface FaceData {
  boundingBox: {
    x: number
    y: number
    width: number
    height: number
  }
  landmarks: Array<{
    x: number
    y: number
    type: FaceLandmarkType
  }>
  confidence: number
}

export enum FaceLandmarkType {
  EYE_LEFT = "eyeLeft",
  EYE_RIGHT = "eyeRight",
  NOSE = "nose",
  MOUTH_LEFT = "mouthLeft",
  MOUTH_RIGHT = "mouthRight",
  JAW = "jaw",
}

export interface EditOperation {
  type:
    | "enhance"
    | "modify"
    | "remove"
    | "add"
    | "swap"
    | "resize"
    | "crop"
    | "distort"
    | "warp"
  region: "face" | "background" | "global"
  parameters: Record<string, unknown>
}

export interface ValidationResult {
  isValid: boolean
  reason?: string
  modifications?: Array<{
    type: string
    severity: "low" | "medium" | "high"
    description: string
  }>
}

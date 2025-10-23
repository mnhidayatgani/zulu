import * as faceDetection from "@tensorflow-models/face-detection"
import * as faceLandmarks from "@tensorflow-models/face-landmarks-detection"
import * as tf from "@tensorflow/tfjs-node"
import sharp from "sharp"
import { FaceData, FaceLandmarkType } from "./types"

export class FaceDetectionUtil {
  private static instance: FaceDetectionUtil
  private detector: faceDetection.FaceDetector | null = null
  private landmarksDetector: faceLandmarks.FaceLandmarksDetector | null = null

  private constructor() {}

  public static async getInstance(): Promise<FaceDetectionUtil> {
    if (!FaceDetectionUtil.instance) {
      FaceDetectionUtil.instance = new FaceDetectionUtil()
      await FaceDetectionUtil.instance.initialize()
    }
    return FaceDetectionUtil.instance
  }

  private async initialize() {
    // Initialize TensorFlow backend
    await tf.setBackend("tensorflow")

    // Load face detection model
    this.detector = await faceDetection.createDetector(
      faceDetection.SupportedModels.MediaPipeFaceDetector,
      {
        runtime: "tfjs",
        maxFaces: 10,
        modelType: "short",
      }
    )

    // Load landmarks detection model
    this.landmarksDetector = await faceLandmarks.createDetector(
      faceLandmarks.SupportedModels.MediaPipeFaceMesh,
      {
        runtime: "tfjs",
        maxFaces: 10,
        refineLandmarks: true,
      }
    )
  }

  public async detectFaces(imageBuffer: Buffer): Promise<FaceData[]> {
    if (!this.detector || !this.landmarksDetector) {
      throw new Error("Face detection models not initialized")
    }

    // Convert buffer to tensor
    const image = await this.bufferToImage(imageBuffer)
    const tensor = tf.browser.fromPixels(image)

    // Detect faces
    const faces = await this.detector.estimateFaces(tensor)
    const landmarks = await this.landmarksDetector.estimateFaces(tensor)

    // Clean up
    tensor.dispose()

    // Convert detections to FaceData format
    return faces.map((face, index) => {
      const detectedLandmarks = landmarks[index]?.keypoints ?? []
      const scores = detectedLandmarks
        .map((point) => point.score)
        .filter((value): value is number => typeof value === "number")
      const confidence =
        scores.length > 0
          ? scores.reduce((sum, value) => sum + value, 0) / scores.length
          : 1

      return {
        boundingBox: {
          x: face.box.xMin,
          y: face.box.yMin,
          width: face.box.width,
          height: face.box.height,
        },
        landmarks: detectedLandmarks.map((point) => ({
          x: point.x,
          y: point.y,
          type: this.getLandmarkType(point.name ?? ""),
        })),
        confidence,
      }
    })
  }

  private async bufferToImage(buffer: Buffer): Promise<ImageData> {
    // Convert buffer to RGBA format
    const { data, info } = await sharp(buffer)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })

    return {
      data: new Uint8ClampedArray(data),
      width: info.width,
      height: info.height,
    } as ImageData
  }

  private getLandmarkType(name: string): FaceLandmarkType {
    const mapping: { [key: string]: FaceLandmarkType } = {
      leftEye: FaceLandmarkType.EYE_LEFT,
      rightEye: FaceLandmarkType.EYE_RIGHT,
      nose: FaceLandmarkType.NOSE,
      mouthLeft: FaceLandmarkType.MOUTH_LEFT,
      mouthRight: FaceLandmarkType.MOUTH_RIGHT,
      jawLine: FaceLandmarkType.JAW,
    }
    return mapping[name] || FaceLandmarkType.NOSE
  }

  public async validateFaceModification(
    beforeImage: Buffer,
    afterImage: Buffer
  ): Promise<boolean> {
    const beforeFaces = await this.detectFaces(beforeImage)
    const afterFaces = await this.detectFaces(afterImage)

    if (beforeFaces.length !== afterFaces.length) {
      return false // Face count changed - not allowed
    }

    // Compare each face's landmarks to detect structural changes
    for (let i = 0; i < beforeFaces.length; i++) {
      const before = beforeFaces[i]
      const after = afterFaces[i]

      // Check for significant landmark position changes
      const landmarkChanges = this.calculateLandmarkChanges(
        before.landmarks,
        after.landmarks
      )
      if (landmarkChanges > 0.1) {
        // 10% threshold for changes
        return false
      }
    }

    return true
  }

  private calculateLandmarkChanges(
    before: Array<{ x: number; y: number }>,
    after: Array<{ x: number; y: number }>
  ): number {
    if (before.length !== after.length) return 1

    let totalChange = 0
    for (let i = 0; i < before.length; i++) {
      const distance = Math.sqrt(
        Math.pow(after[i].x - before[i].x, 2) +
          Math.pow(after[i].y - before[i].y, 2)
      )
      totalChange += distance
    }

    return totalChange / before.length // Average change per landmark
  }
}

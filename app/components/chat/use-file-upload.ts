import { toast } from "@/components/ui/toast"
import { FaceProtectionSettings } from "@/lib/face-protection/ui"
import {
  Attachment,
  checkFileUploadLimit,
  processFiles,
} from "@/lib/file-handling"
import { useCallback, useState } from "react"

export const useFileUpload = () => {
  const [files, setFiles] = useState<File[]>([])
  const [faceProtectionSettings, setFaceProtectionSettings] =
    useState<FaceProtectionSettings>({
      enabled: false,
      blurType: "gaussian",
      strength: 5,
      autoDetect: true,
    })
  const [isProcessingFaces, setIsProcessingFaces] = useState(false)

  const processFaceProtection = async (imageFile: File): Promise<File> => {
    if (
      !faceProtectionSettings.enabled ||
      !imageFile.type.startsWith("image/")
    ) {
      return imageFile
    }

    try {
      const formData = new FormData()
      formData.append("image", imageFile)
      formData.append(
        "options",
        JSON.stringify({
          blurType: faceProtectionSettings.blurType,
          strength: faceProtectionSettings.strength,
          autoDetect: faceProtectionSettings.autoDetect,
        })
      )

      const response = await fetch("/api/face-protection/process", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Failed to process face protection")
      }

      const result = await response.json()

      if (!result.success || !result.processedImage) {
        throw new Error(result.error || "Processing failed")
      }

      // Convert base64 data URL to File
      const base64Data = result.processedImage.split(",")[1]
      const byteCharacters = atob(base64Data)
      const byteArrays = []

      for (let offset = 0; offset < byteCharacters.length; offset += 512) {
        const slice = byteCharacters.slice(offset, offset + 512)
        const byteNumbers = new Array(slice.length)
        for (let i = 0; i < slice.length; i++) {
          byteNumbers[i] = slice.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        byteArrays.push(byteArray)
      }

      const blob = new Blob(byteArrays, { type: imageFile.type })
      const processedFile = new File([blob], imageFile.name, {
        type: imageFile.type,
      })

      if (result.facesDetected > 0) {
        toast({
          title: `Protected ${result.facesDetected} face${result.facesDetected !== 1 ? "s" : ""}`,
          status: "success",
        })
      }

      return processedFile
    } catch (error) {
      console.error("Face protection error:", error)
      toast({
        title: "Face protection failed, using original image",
        status: "warning",
      })
      return imageFile
    }
  }

  const handleFileUploads = async (
    uid: string,
    chatId: string
  ): Promise<Attachment[] | null> => {
    if (files.length === 0) return []

    try {
      await checkFileUploadLimit(uid)
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string }
      if (error.code === "DAILY_FILE_LIMIT_REACHED") {
        toast({
          title: error.message || "Daily file limit reached",
          status: "error",
        })
        return null
      }
    }

    try {
      // Process face protection if enabled
      let processedFiles = files
      if (faceProtectionSettings.enabled) {
        setIsProcessingFaces(true)
        try {
          processedFiles = await Promise.all(
            files.map((file) => processFaceProtection(file))
          )
        } finally {
          setIsProcessingFaces(false)
        }
      }

      const processed = await processFiles(processedFiles, chatId, uid)
      setFiles([])
      return processed
    } catch {
      toast({ title: "Failed to process files", status: "error" })
      return null
    }
  }

  const createOptimisticAttachments = (files: File[]) => {
    return files.map((file) => ({
      name: file.name,
      contentType: file.type,
      url: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
    }))
  }

  const cleanupOptimisticAttachments = (
    attachments?: Array<{ url?: string }>
  ) => {
    if (!attachments) return
    attachments.forEach((attachment) => {
      if (attachment.url?.startsWith("blob:")) {
        URL.revokeObjectURL(attachment.url)
      }
    })
  }

  const handleFileUpload = useCallback((newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles])
  }, [])

  const handleFileRemove = useCallback((file: File) => {
    setFiles((prev) => prev.filter((f) => f !== file))
  }, [])

  return {
    files,
    setFiles,
    handleFileUploads,
    createOptimisticAttachments,
    cleanupOptimisticAttachments,
    handleFileUpload,
    handleFileRemove,
    faceProtectionSettings,
    setFaceProtectionSettings,
    isProcessingFaces,
  }
}

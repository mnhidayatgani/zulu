"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { PhotographyStudio } from "@/lib/photography/ui"
import { Camera } from "lucide-react"
import { useEffect, useState } from "react"

type ButtonPhotographyProps = {
  isUserAuthenticated: boolean
  currentPrompt?: string
  onImageGenerated?: (imageUrl: string, prompt: string) => void
}

export function ButtonPhotography({
  isUserAuthenticated,
  currentPrompt,
  onImageGenerated,
}: ButtonPhotographyProps) {
  const [open, setOpen] = useState(false)
  const [initialPrompt, setInitialPrompt] = useState("")

  // Update initial prompt when dialog opens with current chat input
  useEffect(() => {
    if (open && currentPrompt) {
      setInitialPrompt(currentPrompt)
    }
  }, [open, currentPrompt])

  const handleImageGenerated = (imageUrl: string, prompt: string) => {
    if (onImageGenerated) {
      onImageGenerated(imageUrl, prompt)
      setOpen(false) // Close dialog after generation
    }
  }

  if (!isUserAuthenticated) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button
              size="sm"
              variant="secondary"
              className="border-border dark:bg-secondary size-9 rounded-full border bg-transparent"
              type="button"
              aria-label="Photography Studio"
            >
              <Camera className="size-4" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Photography Studio</TooltipContent>
      </Tooltip>
      <DialogContent className="max-h-[90vh] max-w-7xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Photography Studio</DialogTitle>
        </DialogHeader>
        <PhotographyStudio
          initialPrompt={initialPrompt}
          onImageGenerated={handleImageGenerated}
        />
      </DialogContent>
    </Dialog>
  )
}

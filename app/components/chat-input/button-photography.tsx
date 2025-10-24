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
import { useState } from "react"

type ButtonPhotographyProps = {
  isUserAuthenticated: boolean
}

export function ButtonPhotography({
  isUserAuthenticated,
}: ButtonPhotographyProps) {
  const [open, setOpen] = useState(false)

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
        <PhotographyStudio />
      </DialogContent>
    </Dialog>
  )
}

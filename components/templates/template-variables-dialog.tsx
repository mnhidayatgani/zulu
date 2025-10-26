"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

interface TemplateVariablesDialogProps {
  isOpen: boolean
  onClose: () => void
  variables: string[]
  templateName: string
  onSubmit: (values: Record<string, string>) => void
}

export function TemplateVariablesDialog({
  isOpen,
  onClose,
  variables,
  templateName,
  onSubmit,
}: TemplateVariablesDialogProps) {
  const [values, setValues] = useState<Record<string, string>>({})

  const handleSubmit = () => {
    // Validate all variables are filled
    const missing = variables.filter(
      (v) => !values[v] || values[v].trim() === ""
    )

    if (missing.length > 0) {
      return // Don't submit if missing required variables
    }

    onSubmit(values)
    setValues({}) // Reset
    onClose()
  }

  const handleCancel = () => {
    setValues({}) // Reset
    onClose()
  }

  const allFilled = variables.every((v) => values[v] && values[v].trim() !== "")

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Fill Template Variables</DialogTitle>
          <DialogDescription>
            Template: <span className="font-medium">{templateName}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {variables.map((variable) => (
            <div key={variable} className="space-y-2">
              <Label htmlFor={variable} className="capitalize">
                {variable.replace(/_/g, " ")}
                <span className="ml-1 text-red-500">*</span>
              </Label>
              <Input
                id={variable}
                value={values[variable] || ""}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    [variable]: e.target.value,
                  }))
                }
                placeholder={`Enter ${variable}...`}
                autoFocus={variable === variables[0]}
              />
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!allFilled}>
            Apply Template
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

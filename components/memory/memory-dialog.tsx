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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import type {
  ChatMemory,
  CreateMemoryInput,
  MemoryType,
} from "@/lib/memory/types"
import { useState } from "react"

interface MemoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  memory?: ChatMemory
  onSave: (data: CreateMemoryInput) => void
  isLoading?: boolean
}

const MEMORY_TYPES: {
  value: MemoryType
  label: string
  description: string
}[] = [
  {
    value: "conversation",
    label: "Conversation",
    description: "Key discussion points",
  },
  { value: "fact", label: "Fact", description: "Factual information" },
  { value: "preference", label: "Preference", description: "User preferences" },
  { value: "goal", label: "Goal", description: "User goals or objectives" },
  { value: "insight", label: "Insight", description: "Important insights" },
]

export function MemoryDialog({
  open,
  onOpenChange,
  memory,
  onSave,
  isLoading,
}: MemoryDialogProps) {
  const [content, setContent] = useState(memory?.content || "")
  const [memoryType, setMemoryType] = useState<MemoryType>(
    memory?.memory_type || "conversation"
  )
  const [importance, setImportance] = useState(memory?.importance || 5)
  const [tags, setTags] = useState(memory?.metadata?.tags?.join(", ") || "")

  const handleSave = () => {
    const data: CreateMemoryInput = {
      content,
      memory_type: memoryType,
      importance,
      metadata: tags
        ? {
            tags: tags
              .split(",")
              .map((t: string) => t.trim())
              .filter(Boolean),
          }
        : undefined,
    }
    onSave(data)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{memory ? "Edit Memory" : "Create Memory"}</DialogTitle>
          <DialogDescription>
            {memory
              ? "Update the memory content and settings."
              : "Create a new memory to help the AI remember important context."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Content */}
          <div className="grid gap-2">
            <Label htmlFor="content">Content *</Label>
            <Textarea
              id="content"
              placeholder="Enter the memory content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>

          {/* Memory Type */}
          <div className="grid gap-2">
            <Label htmlFor="type">Type *</Label>
            <Select
              value={memoryType}
              onValueChange={(v) => setMemoryType(v as MemoryType)}
            >
              <SelectTrigger id="type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MEMORY_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{type.label}</span>
                      <span className="text-muted-foreground text-xs">
                        {type.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Importance */}
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="importance">Importance</Label>
              <span className="text-muted-foreground text-sm font-medium">
                {importance}/10
              </span>
            </div>
            <Slider
              id="importance"
              min={1}
              max={10}
              step={1}
              value={[importance]}
              onValueChange={([v]) => setImportance(v)}
              className="w-full"
            />
            <p className="text-muted-foreground text-xs">
              Higher importance memories are retrieved more often
            </p>
          </div>

          {/* Tags */}
          <div className="grid gap-2">
            <Label htmlFor="tags">Tags (optional)</Label>
            <Input
              id="tags"
              placeholder="project, design, api (comma-separated)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!content.trim() || isLoading}>
            {isLoading ? "Saving..." : memory ? "Update" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

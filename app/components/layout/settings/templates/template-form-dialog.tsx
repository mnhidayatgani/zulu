"use client"

import { Badge } from "@/components/ui/badge"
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
import { Textarea } from "@/components/ui/textarea"
import {
  getTemplateCategories,
  useCreateTemplate,
  useUpdateTemplate,
} from "@/lib/templates/hooks"
import type { ChatTemplate } from "@/lib/templates/types"
import { extractVariables } from "@/lib/templates/utils"
import { FileText, X } from "lucide-react"
import { useEffect, useState } from "react"

interface TemplateFormDialogProps {
  isOpen: boolean
  onClose: () => void
  template?: ChatTemplate
}

export function TemplateFormDialog({
  isOpen,
  onClose,
  template,
}: TemplateFormDialogProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [content, setContent] = useState("")
  const [category, setCategory] = useState<string>("custom")
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")
  const [isPublic, setIsPublic] = useState(false)

  const createMutation = useCreateTemplate()
  const updateMutation = useUpdateTemplate()

  const categories = getTemplateCategories().filter((c) => c.value !== "all")

  // Populate form when editing
  useEffect(() => {
    if (template) {
      setName(template.name)
      setDescription(template.description || "")
      setContent(template.content)
      setCategory(template.category || "custom")
      setTags(template.tags || [])
      setIsPublic(template.is_public || false)
    } else {
      // Reset form for new template
      setName("")
      setDescription("")
      setContent("")
      setCategory("custom")
      setTags([])
      setTagInput("")
      setIsPublic(false)
    }
  }, [template, isOpen])

  const detectedVariables = extractVariables(content)

  const handleAddTag = () => {
    const trimmed = tagInput.trim()
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed])
      setTagInput("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const templateData = {
      name,
      description: description || undefined,
      content,
      category: category === "custom" ? undefined : category,
      tags: tags.length > 0 ? tags : undefined,
      is_public: isPublic,
    }

    try {
      if (template?.id) {
        await updateMutation.mutateAsync({
          id: template.id,
          updates: templateData,
        })
      } else {
        await createMutation.mutateAsync(templateData)
      }
      onClose()
    } catch (error) {
      // Error handled by mutation hooks (toast)
      console.error("Failed to save template:", error)
    }
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending
  const canSubmit = name.trim().length >= 3 && content.trim().length >= 10

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {template?.id ? "Edit Template" : "Create Template"}
          </DialogTitle>
          <DialogDescription>
            Create reusable conversation templates with variable substitution.
            Use{" "}
            <code className="bg-muted rounded px-1 py-0.5 text-xs">
              {`{{variable}}`}
            </code>{" "}
            for dynamic placeholders.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Template Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g., API Testing Template"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={3}
            />
            {name.length > 0 && name.length < 3 && (
              <p className="text-destructive text-xs">
                Name must be at least 3 characters
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Brief description of what this template is for"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    <span className="mr-2">{cat.icon}</span>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Template Content */}
          <div className="space-y-2">
            <Label htmlFor="content">
              Template Content <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="content"
              placeholder={`You are an expert in {{language}}...\n\nHelp me with {{task}}.`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              minLength={10}
              rows={8}
              className="font-mono text-sm"
            />
            {content.length > 0 && content.length < 10 && (
              <p className="text-destructive text-xs">
                Content must be at least 10 characters
              </p>
            )}
            {detectedVariables.length > 0 && (
              <div className="rounded-md border p-3">
                <p className="mb-2 text-sm font-medium">
                  Detected Variables ({detectedVariables.length}):
                </p>
                <div className="flex flex-wrap gap-2">
                  {detectedVariables.map((variable, i) => (
                    <Badge key={i} variant="secondary">
                      <FileText className="mr-1 size-3" />
                      {variable}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <div className="flex gap-2">
              <Input
                id="tags"
                placeholder="Add a tag and press Enter"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleAddTag()
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddTag}
                disabled={!tagInput.trim()}
              >
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, i) => (
                  <Badge key={i} variant="secondary">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-destructive ml-1.5"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Public Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_public"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="size-4 rounded border-gray-300"
            />
            <Label htmlFor="is_public" className="cursor-pointer font-normal">
              Make this template public (others can see and use it)
            </Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!canSubmit || isSubmitting}>
              {isSubmitting
                ? "Saving..."
                : template?.id
                  ? "Update Template"
                  : "Create Template"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

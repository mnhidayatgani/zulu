"use client"

import { TemplateFormDialog } from "@/app/components/layout/settings/templates/template-form-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  getTemplateCategories,
  useDeleteTemplate,
  useTemplates,
} from "@/lib/templates/hooks"
import type { ChatTemplate } from "@/lib/templates/types"
import {
  formatTemplatePreview,
  getCategoryDisplayName,
  getTemplateCategoryIcon,
} from "@/lib/templates/utils"
import {
  Copy,
  Edit,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { useState } from "react"

export function TemplatesSettings() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<ChatTemplate | null>(
    null
  )

  const { data: templates = [], isLoading } = useTemplates(
    selectedCategory === "all" ? undefined : (selectedCategory as any),
    searchQuery || undefined
  )

  const deleteTemplateMutation = useDeleteTemplate()

  const categories = getTemplateCategories()

  // Filter to show only custom (user-created) templates
  const customTemplates = templates.filter((t) => !t.is_system)

  const handleDelete = async (template: ChatTemplate) => {
    if (
      confirm(
        `Are you sure you want to delete "${template.name}"? This action cannot be undone.`
      )
    ) {
      await deleteTemplateMutation.mutateAsync(template.id)
    }
  }

  const handleEdit = (template: ChatTemplate) => {
    setEditingTemplate(template)
  }

  const handleDuplicate = (template: ChatTemplate) => {
    setEditingTemplate({
      ...template,
      id: "", // Will create new template
      name: `${template.name} (Copy)`,
      is_system: false,
      is_public: false,
    } as ChatTemplate)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold">Chat Templates</h2>
        <p className="text-muted-foreground text-sm">
          Create and manage custom templates with variable substitution support.
          Use{" "}
          <code className="bg-muted rounded px-1 py-0.5 text-xs">
            {`{{variable}}`}
          </code>{" "}
          syntax for dynamic placeholders.
        </p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="mr-2 size-4" />
          Create Template
        </Button>
      </div>

      {/* Category Filter */}
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-2 pb-2">
          {categories.map((category) => (
            <Button
              key={category.value}
              variant={
                selectedCategory === category.value ? "default" : "outline"
              }
              size="sm"
              onClick={() => setSelectedCategory(category.value)}
              className="shrink-0"
            >
              <span className="mr-1.5">{category.icon}</span>
              {category.label}
            </Button>
          ))}
        </div>
      </ScrollArea>

      {/* Templates List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-muted-foreground py-12 text-center">
            <FileText className="mx-auto mb-4 size-12 opacity-20" />
            <p>Loading templates...</p>
          </div>
        ) : customTemplates.length === 0 ? (
          <div className="text-muted-foreground py-12 text-center">
            <FileText className="mx-auto mb-4 size-12 opacity-20" />
            <p className="mb-2 font-medium">No custom templates yet</p>
            <p className="text-sm">
              {searchQuery || selectedCategory !== "all"
                ? "Try adjusting your filters or search query."
                : "Create your first template to get started!"}
            </p>
            {!searchQuery && selectedCategory === "all" && (
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="mt-4"
                variant="outline"
              >
                <Plus className="mr-2 size-4" />
                Create Template
              </Button>
            )}
          </div>
        ) : (
          customTemplates.map((template) => (
            <Card key={template.id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-2">
                  {/* Template Header */}
                  <div className="flex items-start gap-3">
                    <div className="bg-primary/10 flex size-10 shrink-0 items-center justify-center rounded-lg text-lg">
                      {getTemplateCategoryIcon(template.category || "custom")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        <h3 className="font-semibold">{template.name}</h3>
                        {template.is_public && (
                          <Badge variant="secondary" className="shrink-0">
                            <ExternalLink className="mr-1 size-3" />
                            Public
                          </Badge>
                        )}
                      </div>
                      {template.description && (
                        <p className="text-muted-foreground mt-1 text-sm">
                          {template.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Template Content Preview */}
                  <div className="bg-muted/50 rounded-md p-3">
                    <p className="text-muted-foreground text-sm">
                      {formatTemplatePreview(template.content, 200)}
                    </p>
                  </div>

                  {/* Template Metadata */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">
                      {getCategoryDisplayName(template.category || "custom")}
                    </Badge>
                    {Array.isArray(template.variables) &&
                      template.variables.length > 0 && (
                        <Badge variant="secondary">
                          <FileText className="mr-1 size-3" />
                          {template.variables.length} variable
                          {template.variables.length !== 1 ? "s" : ""}
                        </Badge>
                      )}
                    {template.tags && template.tags.length > 0 && (
                      <>
                        {template.tags.slice(0, 3).map((tag, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {template.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{template.tags.length - 3} more
                          </Badge>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDuplicate(template)}
                    title="Duplicate template"
                  >
                    <Copy className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(template)}
                    title="Edit template"
                  >
                    <Edit className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(template)}
                    title="Delete template"
                    disabled={deleteTemplateMutation.isPending}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Create/Edit Dialog */}
      <TemplateFormDialog
        isOpen={isCreateDialogOpen || !!editingTemplate}
        onClose={() => {
          setIsCreateDialogOpen(false)
          setEditingTemplate(null)
        }}
        template={editingTemplate || undefined}
      />
    </div>
  )
}

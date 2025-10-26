"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { getTemplateCategories, useTemplates } from "@/lib/templates/hooks"
import { ChatTemplate, TemplateCategory } from "@/lib/templates/types"
import {
  extractVariables,
  formatTemplatePreview,
  getCategoryDisplayName,
  getTemplateCategoryIcon,
  substituteVariables,
} from "@/lib/templates/utils"
import { FileText, Search } from "lucide-react"
import { useState } from "react"
import { TemplateVariablesDialog } from "./template-variables-dialog"

interface TemplateSelectorProps {
  onTemplateApply: (content: string) => void
  className?: string
  variant?: "button" | "icon"
}

export function TemplateSelector({
  onTemplateApply,
  className,
  variant = "button",
}: TemplateSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [category, setCategory] = useState<TemplateCategory>("all")
  const [search, setSearch] = useState("")
  const [selectedTemplate, setSelectedTemplate] = useState<ChatTemplate | null>(
    null
  )
  const [isVariableDialogOpen, setIsVariableDialogOpen] = useState(false)

  const { data: templates = [], isLoading } = useTemplates(category, search)
  const categories = getTemplateCategories()

  const handleTemplateClick = (template: ChatTemplate) => {
    const variables = extractVariables(template.content)

    if (variables.length > 0) {
      // Has variables - show dialog
      setSelectedTemplate(template)
      setIsVariableDialogOpen(true)
    } else {
      // No variables - apply directly
      onTemplateApply(template.content)
      setIsOpen(false)
    }
  }

  const handleVariablesSubmit = (values: Record<string, string>) => {
    if (!selectedTemplate) return

    const filledContent = substituteVariables(selectedTemplate.content, values)
    onTemplateApply(filledContent)
    setSelectedTemplate(null)
    setIsOpen(false)
  }

  // Group templates by category
  const groupedTemplates = templates.reduce(
    (acc, template) => {
      const cat = template.category || "custom"
      if (!acc[cat]) acc[cat] = []
      acc[cat].push(template)
      return acc
    },
    {} as Record<string, ChatTemplate[]>
  )

  const triggerButton =
    variant === "icon" ? (
      <Button variant="ghost" size="icon" className={className}>
        <FileText className="size-5" />
      </Button>
    ) : (
      <Button variant="outline" className={className}>
        <FileText className="mr-2 size-4" />
        Templates
      </Button>
    )

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
        <PopoverContent className="w-[500px] p-0" align="start">
          <div className="flex flex-col">
            {/* Header with search */}
            <div className="border-b p-4">
              <h4 className="mb-3 font-semibold">Chat Templates</h4>
              <div className="relative">
                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  placeholder="Search templates..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Category tabs */}
            <div className="border-b p-2">
              <div className="flex gap-1 overflow-x-auto">
                {categories.map((cat) => (
                  <Button
                    key={cat.value}
                    variant={category === cat.value ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setCategory(cat.value)}
                    className="whitespace-nowrap"
                  >
                    <span className="mr-1.5">{cat.icon}</span>
                    {cat.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Template list */}
            <ScrollArea className="h-[400px]">
              {isLoading ? (
                <div className="text-muted-foreground p-8 text-center">
                  Loading templates...
                </div>
              ) : Object.keys(groupedTemplates).length === 0 ? (
                <div className="text-muted-foreground p-8 text-center">
                  <FileText className="mx-auto mb-2 size-8 opacity-50" />
                  <p className="text-sm">No templates found</p>
                  {search && (
                    <p className="mt-1 text-xs">
                      Try adjusting your search or category filter
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-4 p-2">
                  {Object.entries(groupedTemplates).map(
                    ([cat, templateList]) => (
                      <div key={cat}>
                        <div className="mb-2 flex items-center gap-2 px-2">
                          <span className="text-lg">
                            {getTemplateCategoryIcon(cat)}
                          </span>
                          <h5 className="text-muted-foreground text-sm font-medium">
                            {getCategoryDisplayName(cat)}
                          </h5>
                          <div className="bg-border h-px flex-1" />
                        </div>

                        <div className="space-y-1">
                          {templateList.map((template) => {
                            const variables = extractVariables(template.content)

                            return (
                              <button
                                key={template.id}
                                onClick={() => handleTemplateClick(template)}
                                className="hover:border-border hover:bg-accent w-full rounded-lg border border-transparent p-3 text-left transition-colors"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <div className="mb-1 flex items-center gap-2">
                                      <span className="text-sm font-medium">
                                        {template.name}
                                      </span>
                                      {template.is_system && (
                                        <Badge
                                          variant="secondary"
                                          className="px-1.5 py-0 text-[10px]"
                                        >
                                          System
                                        </Badge>
                                      )}
                                    </div>

                                    {template.description && (
                                      <p className="text-muted-foreground mb-2 text-xs">
                                        {template.description}
                                      </p>
                                    )}

                                    {variables.length > 0 && (
                                      <div className="flex flex-wrap gap-1">
                                        {variables.map((v) => (
                                          <Badge
                                            key={v}
                                            variant="outline"
                                            className="px-1.5 py-0 text-[10px]"
                                          >
                                            {`{{${v}}}`}
                                          </Badge>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <p className="text-muted-foreground mt-2 line-clamp-2 text-xs">
                                  {formatTemplatePreview(template.content, 150)}
                                </p>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </ScrollArea>
          </div>
        </PopoverContent>
      </Popover>

      {/* Variables dialog */}
      {selectedTemplate && (
        <TemplateVariablesDialog
          isOpen={isVariableDialogOpen}
          onClose={() => {
            setIsVariableDialogOpen(false)
            setSelectedTemplate(null)
          }}
          variables={extractVariables(selectedTemplate.content)}
          templateName={selectedTemplate.name}
          onSubmit={handleVariablesSubmit}
        />
      )}
    </>
  )
}

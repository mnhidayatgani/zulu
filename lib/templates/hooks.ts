"use client"

import { toast } from "@/components/ui/toast"
import { fetchClient } from "@/lib/fetch"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ChatTemplate, TemplateCategory, TemplateFormData } from "./types"

const TEMPLATES_QUERY_KEY = "chat-templates"

/**
 * Fetch all accessible templates for the current user
 */
async function fetchTemplates(
  category?: TemplateCategory,
  search?: string
): Promise<ChatTemplate[]> {
  const params = new URLSearchParams()
  if (category && category !== "all") {
    params.append("category", category)
  }
  if (search) {
    params.append("search", search)
  }

  const url = `/api/templates${params.toString() ? `?${params}` : ""}`
  const response = await fetchClient(url)

  if (!response.ok) {
    throw new Error("Failed to fetch templates")
  }

  const data = await response.json()
  return data.templates || []
}

/**
 * Create a new template
 */
async function createTemplate(
  formData: TemplateFormData
): Promise<ChatTemplate> {
  const response = await fetchClient("/api/templates", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Failed to create template")
  }

  const data = await response.json()
  return data.template
}

/**
 * Update an existing template
 */
async function updateTemplate(
  id: string,
  updates: Partial<TemplateFormData>
): Promise<ChatTemplate> {
  const response = await fetchClient("/api/templates", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id, ...updates }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Failed to update template")
  }

  const data = await response.json()
  return data.template
}

/**
 * Delete a template
 */
async function deleteTemplate(id: string): Promise<void> {
  const response = await fetchClient(`/api/templates?id=${id}`, {
    method: "DELETE",
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Failed to delete template")
  }
}

/**
 * React hook to fetch templates
 */
export function useTemplates(category?: TemplateCategory, search?: string) {
  return useQuery({
    queryKey: [TEMPLATES_QUERY_KEY, category, search],
    queryFn: () => fetchTemplates(category, search),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

/**
 * React hook to create a template
 */
export function useCreateTemplate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TEMPLATES_QUERY_KEY] })
      toast({
        title: "Template created",
        description: "Your template has been saved successfully",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create template",
        description: error.message,
      })
    },
  })
}

/**
 * React hook to update a template
 */
export function useUpdateTemplate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string
      updates: Partial<TemplateFormData>
    }) => updateTemplate(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TEMPLATES_QUERY_KEY] })
      toast({
        title: "Template updated",
        description: "Your changes have been saved",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update template",
        description: error.message,
      })
    },
  })
}

/**
 * React hook to delete a template
 */
export function useDeleteTemplate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TEMPLATES_QUERY_KEY] })
      toast({
        title: "Template deleted",
        description: "The template has been removed",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete template",
        description: error.message,
      })
    },
  })
}

/**
 * Get template categories
 */
export function getTemplateCategories(): {
  value: TemplateCategory
  label: string
  icon: string
}[] {
  return [
    { value: "all", label: "All Templates", icon: "📚" },
    { value: "coding", label: "Coding", icon: "💻" },
    { value: "writing", label: "Writing", icon: "✍️" },
    { value: "analysis", label: "Analysis", icon: "📊" },
    { value: "creative", label: "Creative", icon: "🎨" },
    { value: "education", label: "Education", icon: "📚" },
    { value: "business", label: "Business", icon: "💼" },
    { value: "custom", label: "Custom", icon: "📝" },
  ]
}

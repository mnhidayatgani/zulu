import { ChatTemplate, ParsedTemplate, VariableValues } from "./types"

/**
 * Extract variables from template content
 * Finds all {{variable}} patterns in the content
 */
export function extractVariables(content: string): string[] {
  const matches = content.match(/\{\{([^}]+)\}\}/g) || []
  const variables = matches.map((match) =>
    match.replace(/\{\{|\}\}/g, "").trim()
  )
  return [...new Set(variables)] // Remove duplicates
}

/**
 * Substitute variables in template content
 * Replaces {{variable}} with provided values
 */
export function substituteVariables(
  content: string,
  values: VariableValues
): string {
  let result = content

  Object.entries(values).forEach(([key, value]) => {
    const pattern = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, "g")
    result = result.replace(pattern, value)
  })

  return result
}

/**
 * Check if template content has all variables filled
 */
export function hasUnfilledVariables(content: string): boolean {
  return /\{\{([^}]+)\}\}/.test(content)
}

/**
 * Get missing variables (not yet substituted)
 */
export function getMissingVariables(content: string): string[] {
  return extractVariables(content)
}

/**
 * Parse template to include variable metadata
 */
export function parseTemplate(template: ChatTemplate): ParsedTemplate {
  const variables = extractVariables(template.content)

  return {
    ...template,
    parsedVariables: variables.map((name) => ({
      name,
      required: true, // All variables are required by default
    })),
  }
}

/**
 * Validate variable values
 * Returns array of missing required variables
 */
export function validateVariables(
  template: ChatTemplate,
  values: VariableValues
): string[] {
  const required = extractVariables(template.content)
  const missing: string[] = []

  required.forEach((varName) => {
    if (!values[varName] || values[varName].trim() === "") {
      missing.push(varName)
    }
  })

  return missing
}

/**
 * Format template for display
 * Truncates content and provides preview
 */
export function formatTemplatePreview(
  content: string,
  maxLength = 100
): string {
  if (content.length <= maxLength) {
    return content
  }
  return content.substring(0, maxLength) + "..."
}

/**
 * Get template icon based on category
 */
export function getTemplateCategoryIcon(category: string | null): string {
  switch (category) {
    case "coding":
      return "💻"
    case "writing":
      return "✍️"
    case "analysis":
      return "📊"
    case "creative":
      return "🎨"
    case "education":
      return "📚"
    case "business":
      return "💼"
    default:
      return "📝"
  }
}

/**
 * Get category display name
 */
export function getCategoryDisplayName(category: string | null): string {
  if (!category) return "Custom"

  return category.charAt(0).toUpperCase() + category.slice(1)
}

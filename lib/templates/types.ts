import { Tables } from "@/app/types/database.types"

// Template type from database
export type ChatTemplate = Tables<"chat_templates">

// Template categories
export type TemplateCategory =
  | "coding"
  | "writing"
  | "analysis"
  | "creative"
  | "education"
  | "business"
  | "custom"
  | "all"

// Template variable definition
export interface TemplateVariable {
  name: string
  description?: string
  defaultValue?: string
  required?: boolean
}

// Template with parsed variables
export interface ParsedTemplate extends ChatTemplate {
  parsedVariables: TemplateVariable[]
}

// Template form data
export interface TemplateFormData {
  name: string
  description?: string
  content: string
  category?: string
  tags?: string[]
  is_public?: boolean
}

// Variable values for substitution
export type VariableValues = Record<string, string>

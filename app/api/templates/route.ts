import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

// GET /api/templates - List all accessible templates for the user
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 500 }
      )
    }

    // Get the current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get URL search params
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category")
    const search = searchParams.get("search")

    // Build query
    let query = supabase
      .from("chat_templates")
      .select("*")
      .order("category", { ascending: true })
      .order("name", { ascending: true })

    // Apply category filter if provided
    if (category && category !== "all") {
      query = query.eq("category", category)
    }

    // Apply search filter if provided
    if (search) {
      query = query.or(
        `name.ilike.%${search}%,description.ilike.%${search}%,tags.cs.{${search}}`
      )
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching templates:", error)
      return NextResponse.json(
        { error: "Failed to fetch templates" },
        { status: 500 }
      )
    }

    return NextResponse.json({ templates: data || [] })
  } catch (error) {
    console.error("Error in templates GET API:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/templates - Create a new user template
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 500 }
      )
    }

    // Get the current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Parse request body
    const body = await request.json()
    const { name, description, content, category, variables, tags, is_public } =
      body

    // Validate required fields
    if (!name || !content) {
      return NextResponse.json(
        { error: "Name and content are required" },
        { status: 400 }
      )
    }

    if (name.length < 3) {
      return NextResponse.json(
        { error: "Name must be at least 3 characters" },
        { status: 400 }
      )
    }

    if (content.length < 10) {
      return NextResponse.json(
        { error: "Content must be at least 10 characters" },
        { status: 400 }
      )
    }

    // Extract variables from content ({{variable}} syntax)
    const variableMatches = content.match(/\{\{([^}]+)\}\}/g) || []
    const extractedVariables = variableMatches.map((match: string) =>
      match.replace(/\{\{|\}\}/g, "").trim()
    )
    const uniqueVariables = [...new Set(extractedVariables)]

    // Insert new template
    const { data, error } = await supabase
      .from("chat_templates")
      .insert({
        user_id: user.id,
        name,
        description: description || null,
        content,
        category: category || "custom",
        variables: variables || uniqueVariables,
        tags: tags || [],
        is_public: is_public || false,
        is_system: false,
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating template:", error)
      return NextResponse.json(
        { error: "Failed to create template" },
        { status: 500 }
      )
    }

    return NextResponse.json({ template: data }, { status: 201 })
  } catch (error) {
    console.error("Error in templates POST API:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PATCH /api/templates - Update a user template
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()

    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 500 }
      )
    }

    // Get the current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Parse request body
    const body = await request.json()
    const {
      id,
      name,
      description,
      content,
      category,
      variables,
      tags,
      is_public,
    } = body

    // Validate required fields
    if (!id) {
      return NextResponse.json(
        { error: "Template ID is required" },
        { status: 400 }
      )
    }

    // Build update object (only include provided fields)
    const updates: any = {}
    if (name !== undefined) {
      if (name.length < 3) {
        return NextResponse.json(
          { error: "Name must be at least 3 characters" },
          { status: 400 }
        )
      }
      updates.name = name
    }
    if (description !== undefined) updates.description = description
    if (content !== undefined) {
      if (content.length < 10) {
        return NextResponse.json(
          { error: "Content must be at least 10 characters" },
          { status: 400 }
        )
      }
      updates.content = content

      // Re-extract variables if content changed
      const variableMatches = content.match(/\{\{([^}]+)\}\}/g) || []
      const extractedVariables = variableMatches.map((match: string) =>
        match.replace(/\{\{|\}\}/g, "").trim()
      )
      updates.variables = [...new Set(extractedVariables)]
    }
    if (category !== undefined) updates.category = category
    if (variables !== undefined) updates.variables = variables
    if (tags !== undefined) updates.tags = tags
    if (is_public !== undefined) updates.is_public = is_public

    // Update template (RLS will ensure user owns it)
    const { data, error } = await supabase
      .from("chat_templates")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id) // Extra safety check
      .select()
      .single()

    if (error) {
      console.error("Error updating template:", error)
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { error: "Template not found or access denied" },
          { status: 404 }
        )
      }
      return NextResponse.json(
        { error: "Failed to update template" },
        { status: 500 }
      )
    }

    return NextResponse.json({ template: data })
  } catch (error) {
    console.error("Error in templates PATCH API:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/templates - Delete a user template
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()

    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection failed" },
        { status: 500 }
      )
    }

    // Get the current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get template ID from URL
    const searchParams = request.nextUrl.searchParams
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { error: "Template ID is required" },
        { status: 400 }
      )
    }

    // Delete template (RLS will ensure user owns it)
    const { error } = await supabase
      .from("chat_templates")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id) // Extra safety check

    if (error) {
      console.error("Error deleting template:", error)
      return NextResponse.json(
        { error: "Failed to delete template" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in templates DELETE API:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

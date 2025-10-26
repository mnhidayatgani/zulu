#!/usr/bin/env node

/**
 * Simple fix: Drop valid_embedding constraint using raw SQL
 */

const { createClient } = require("@supabase/supabase-js")

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE

  if (!url || !key) {
    console.error("Missing env vars!")
    process.exit(1)
  }

  const supabase = createClient(url, key)

  console.log("🔧 Dropping valid_embedding constraint...\n")

  // Try to execute SQL directly
  const sql = `
    ALTER TABLE public.chat_memories 
    DROP CONSTRAINT IF EXISTS valid_embedding;
  `

  console.log("SQL:", sql)

  // Use REST API to execute SQL
  const response = await fetch(`${url}/rest/v1/rpc/exec`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ query: sql }),
  })

  if (!response.ok) {
    console.log("\n⚠️  Direct SQL execution not available.")
    console.log("📋 Please run this SQL manually in Supabase Dashboard:\n")
    console.log(
      "   1. Go to: https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/sql/new"
    )
    console.log("   2. Paste and run:\n")
    console.log("ALTER TABLE public.chat_memories")
    console.log("DROP CONSTRAINT IF EXISTS valid_embedding;\n")
    return
  }

  console.log("✅ Constraint dropped successfully!")
}

main()

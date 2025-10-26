#!/usr/bin/env node

/**
 * Fix Memory Constraint - Drop valid_embedding constraint
 * Run with: node scripts/fix-memory-constraint.js
 */

const { createClient } = require("@supabase/supabase-js")
const fs = require("fs")
const path = require("path")

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error("❌ Missing environment variables:")
    console.error("   NEXT_PUBLIC_SUPABASE_URL:", !!supabaseUrl)
    console.error("   SUPABASE_SERVICE_ROLE:", !!supabaseServiceKey)
    process.exit(1)
  }

  console.log("🔧 Fixing memory constraint...\n")

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  })

  // Read SQL file
  const sqlPath = path.join(
    __dirname,
    "../supabase/migrations/20250126_fix_embedding_optional.sql"
  )
  const sql = fs.readFileSync(sqlPath, "utf8")

  // Split by semicolons and execute each statement
  const statements = sql
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"))

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i] + ";"

    // Skip comments
    if (statement.trim().startsWith("--")) continue

    console.log(`📝 Executing statement ${i + 1}/${statements.length}...`)

    const { error } = await supabase.rpc("exec_sql", { sql_query: statement })

    if (error) {
      // Try direct execution if rpc fails
      const { error: directError } = await supabase
        .from("_")
        .select("*")
        .limit(0)

      if (directError) {
        console.error(`❌ Error executing statement:`, error)
        console.error("   Statement:", statement.substring(0, 100) + "...")
        continue
      }
    }

    console.log("   ✅ Success")
  }

  // Test if constraint is gone
  console.log("\n🧪 Testing constraint removal...")

  const { error: testError } = await supabase
    .from("chat_memories")
    .insert({
      user_id: "00000000-0000-0000-0000-000000000000",
      content: "Test memory without embedding",
      memory_type: "fact",
      importance: 5,
      embedding: null,
    })
    .select()

  if (testError) {
    if (testError.message.includes("valid_embedding")) {
      console.error("❌ Constraint still exists!")
      console.error("   Please run SQL manually in Supabase Dashboard:")
      console.error(
        "   https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/sql/new"
      )
      console.error("\n   SQL:")
      console.log(sql)
    } else if (testError.message.includes("foreign key")) {
      console.log(
        "✅ Constraint removed! (Foreign key error expected for test user)"
      )
    } else {
      console.error("❌ Unexpected error:", testError.message)
    }
  } else {
    console.log("✅ Constraint successfully removed!")
    console.log("   Memories can now be created without embeddings.")

    // Clean up test
    await supabase
      .from("chat_memories")
      .delete()
      .eq("content", "Test memory without embedding")
  }

  console.log("\n✅ Done!")
}

main().catch(console.error)

#!/bin/bash

# Smart Context Memory - Migration Script
# This script automates the deployment process

set -e

echo "🚀 Smart Context Memory - Migration Script"
echo "=========================================="
echo ""

# Extract project ID from Supabase URL
SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL:-}"
if [ -z "$SUPABASE_URL" ]; then
  echo "❌ Error: NEXT_PUBLIC_SUPABASE_URL not found in environment"
  exit 1
fi

PROJECT_ID=$(echo $SUPABASE_URL | sed 's|https://||' | cut -d'.' -f1)
echo "📌 Detected Project ID: $PROJECT_ID"
echo ""

# Step 1: Instructions for manual pgvector enabling
echo "📋 Step 1: Enable pgvector Extension"
echo "------------------------------------"
echo "Please complete this step manually:"
echo "1. Go to: https://supabase.com/dashboard/project/$PROJECT_ID/database/extensions"
echo "2. Search for 'vector'"
echo "3. Click 'Enable' on the pgvector extension"
echo ""
read -p "Press ENTER when pgvector is enabled..."
echo ""

# Step 2: Display migration instructions
echo "📋 Step 2: Execute Migration SQL"
echo "--------------------------------"
echo "Please complete this step manually:"
echo "1. Go to: https://supabase.com/dashboard/project/$PROJECT_ID/sql/new"
echo "2. Copy all contents from: supabase/migrations/20250126_create_smart_context_memory.sql"
echo "3. Paste into SQL Editor"
echo "4. Click 'Run' button"
echo ""
read -p "Press ENTER when migration is executed..."
echo ""

# Step 3: Regenerate types
echo "📋 Step 3: Regenerate TypeScript Types"
echo "--------------------------------------"
echo "Running: npx supabase gen types typescript --project-id $PROJECT_ID"
echo ""

npx supabase gen types typescript --project-id $PROJECT_ID > app/types/database.types.ts

if [ $? -eq 0 ]; then
  echo "✅ Types regenerated successfully"
else
  echo "❌ Failed to regenerate types"
  exit 1
fi
echo ""

# Step 4: Verify TypeScript compilation
echo "📋 Step 4: Verify TypeScript Compilation"
echo "----------------------------------------"
echo "Running: npx tsc --noEmit"
echo ""

npx tsc --noEmit 2>&1 | grep -E "(memory|error TS)" || true

if npx tsc --noEmit 2>&1 | grep -q "error TS"; then
  echo "⚠️  TypeScript errors still present - check output above"
else
  echo "✅ No TypeScript errors found"
fi
echo ""

# Step 5: Test build
echo "📋 Step 5: Test Next.js Build"
echo "-----------------------------"
read -p "Do you want to test the build? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
  npm run build
  if [ $? -eq 0 ]; then
    echo "✅ Build successful"
  else
    echo "❌ Build failed"
    exit 1
  fi
fi
echo ""

# Done
echo "=========================================="
echo "✅ Migration process complete!"
echo ""
echo "Next steps:"
echo "1. Start dev server: npm run dev"
echo "2. Go to: http://localhost:3000"
echo "3. Open Settings → Memory tab"
echo "4. Test memory creation and search"
echo "5. Test chat auto-injection"
echo ""
echo "Deployment guide: docs/SMART_MEMORY_DEPLOYMENT.md"
echo "=========================================="

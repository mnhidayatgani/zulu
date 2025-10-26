# Smart Context Memory - Deployment Guide

## Prerequisites

- Supabase project access with admin privileges
- OpenAI API key configured in environment variables

## Step 1: Enable pgvector Extension

1. Login to your Supabase Dashboard
2. Navigate to: **Database** → **Extensions**
3. Search for "vector" or "pgvector"
4. Click **Enable** on the `vector` extension
5. Wait for confirmation (usually instant)

## Step 2: Execute Migration SQL

### Option A: Using Supabase Dashboard (Recommended)

1. Go to: **SQL Editor** → **New Query**
2. Copy the entire contents of: `supabase/migrations/20250126_create_smart_context_memory.sql`
3. Paste into the SQL editor
4. Click **Run** button
5. Verify success message appears

### Option B: Using Supabase CLI

```bash
# If you have Supabase CLI installed
npx supabase db push
```

## Step 3: Verify Migration Success

Run this verification query in SQL Editor:

```sql
-- Verify tables exist
SELECT tablename FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('chat_memories', 'memory_context_injections');

-- Verify enum type
SELECT typname, enumlabel
FROM pg_type
JOIN pg_enum ON pg_enum.enumtypid = pg_type.oid
WHERE typname = 'memory_type';

-- Verify RPC functions
SELECT routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
AND routine_name IN (
  'search_similar_memories',
  'get_memory_stats',
  'update_memory_timestamp',
  'increment_memory_access'
);

-- Verify vector extension
SELECT extname, extversion
FROM pg_extension
WHERE extname = 'vector';
```

**Expected Results:**

- 2 tables: `chat_memories`, `memory_context_injections`
- 5 enum values: conversation, fact, preference, goal, insight
- 4 RPC functions
- vector extension version 0.5.x or higher

## Step 4: Regenerate TypeScript Types

```bash
# From project root
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > app/types/database.types.ts
```

Replace `YOUR_PROJECT_ID` with your actual Supabase project ID (found in Settings → General).

## Step 5: Verify TypeScript Compilation

```bash
npx tsc --noEmit
```

All memory-related TypeScript errors should now be resolved.

## Step 6: Test the API Endpoints

### Test 1: Create Memory

```bash
curl -X POST http://localhost:3000/api/memory \
  -H "Content-Type: application/json" \
  -d '{
    "content": "User prefers dark mode and concise responses",
    "memory_type": "preference",
    "importance": 8
  }'
```

### Test 2: Search Memories

```bash
curl -X POST http://localhost:3000/api/memory/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What are my UI preferences?",
    "limit": 5,
    "threshold": 0.7
  }'
```

### Test 3: Get All Memories

```bash
curl http://localhost:3000/api/memory
```

## Troubleshooting

### Error: "extension vector does not exist"

**Solution:** Enable pgvector extension in Database → Extensions

### Error: "type memory_type already exists"

**Solution:** The enum already exists - this is safe to ignore

### Error: "relation chat_memories already exists"

**Solution:** Migration already ran - check if you need to run it again

### TypeScript errors persist

**Solution:**

1. Ensure migration was successful
2. Re-run type generation command
3. Restart TypeScript server in VS Code (Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server")

## Post-Deployment Checklist

- [ ] pgvector extension enabled
- [ ] Migration executed successfully
- [ ] 2 tables created (chat_memories, memory_context_injections)
- [ ] 4 RPC functions created
- [ ] TypeScript types regenerated
- [ ] No TypeScript errors in memory files
- [ ] API endpoints responding
- [ ] Memory UI accessible in Settings → Memory tab
- [ ] Chat auto-injection working

## Next Steps

After successful deployment:

1. Test memory creation from UI
2. Test semantic search functionality
3. Create a few test memories
4. Verify chat auto-injection in conversation
5. Monitor OpenAI API usage for embeddings

## Cost Estimation

- **Embeddings:** ~$0.02 per 1M tokens (text-embedding-3-small)
- **Storage:** ~10KB per memory (including vector)
- **Expected cost:** <$0.01/month per active user with 50 memories

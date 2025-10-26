# Quick Fix - Embedding Constraint Issue

## Problem

```
Error creating memory: new row violates check constraint "valid_embedding"
```

Database constraint requires embedding to be NOT NULL, but we want to allow memories without embeddings when OpenAI quota is exceeded.

## Solution - Execute SQL in Supabase Dashboard

### Step 1: Open Supabase SQL Editor

Click this link:

```
https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/sql/new
```

### Step 2: Copy & Paste This SQL

```sql
-- Drop the NOT NULL constraint on embedding
ALTER TABLE public.chat_memories
DROP CONSTRAINT IF EXISTS valid_embedding;

-- Add comment explaining NULL embeddings are allowed
COMMENT ON COLUMN public.chat_memories.embedding IS
'Vector embedding for semantic search. NULL allowed when API quota exceeded.';
```

### Step 3: Click "RUN" Button

You should see: `Success. No rows returned`

## Verify Fix

After running the SQL, test memory creation:

1. **Go to**: http://localhost:3000 (login required)
2. **Open Settings** → Memory tab
3. **Click "New Memory"**
4. **Fill in**:
   - Content: "Test memory"
   - Type: Fact
   - Importance: 5
5. **Click "Create"**

**Expected Result:**

- ✅ Memory created successfully
- ⚠️ Warning: "Memory created without embedding - semantic search unavailable"
- Memory appears in list

## What This Fixes

- ✅ Memories can be created when OpenAI quota exceeded
- ✅ Manual memory management works
- ⚠️ Semantic search only works for memories WITH embeddings
- 💡 You can add OpenAI credits later to enable semantic search

## Alternative: Run via Script (Advanced)

If you prefer automation:

```bash
cd /home/ngixdev/zulu
node scripts/fix-constraint-simple.js
```

Note: This may not work depending on Supabase RPC configuration. Manual SQL execution is recommended.

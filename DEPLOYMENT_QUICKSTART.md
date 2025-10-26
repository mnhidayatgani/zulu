# Quick Start - Phase 5 Deployment

## 🚀 5-Minute Deployment

### Step 1: Enable pgvector (30 seconds)

```
1. Open: https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/database/extensions
2. Search: "vector"
3. Click: "Enable" on pgvector
```

### Step 2: Execute Migration (2 minutes)

```
1. Open: https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/sql/new
2. Copy: supabase/migrations/20250126_create_smart_context_memory.sql
3. Paste → Click "Run"
4. Verify: "Success" message
```

### Step 3: Regenerate Types (1 minute)

```bash
npx supabase gen types typescript --project-id zibnljsmvdlkdzytiuhm > app/types/database.types.ts
```

### Step 4: Verify Build (1 minute)

```bash
npx tsc --noEmit
# Should show 0 memory-related errors
```

### Step 5: Test Features (30 seconds)

```bash
npm run dev
# Open: http://localhost:3000
# Go to: Settings → Memory tab
# Click: "New Memory" button
```

## ✅ Success Checklist

- [ ] pgvector extension enabled
- [ ] Migration executed (Success message shown)
- [ ] Types regenerated (file updated)
- [ ] TypeScript compiles (0 errors)
- [ ] Memory tab visible in Settings
- [ ] Image Tools page accessible at /tools/image

## 🐛 Quick Troubleshooting

**Problem:** "extension vector does not exist"
**Fix:** Enable pgvector in Database → Extensions

**Problem:** TypeScript errors persist
**Fix:** Restart VS Code TypeScript server (Cmd/Ctrl+Shift+P → "TypeScript: Restart TS Server")

**Problem:** Memory tab not showing
**Fix:** Check browser console for errors, verify migration success

## 📚 Full Documentation

- Deployment Guide: `docs/SMART_MEMORY_DEPLOYMENT.md`
- Testing Guide: `docs/PHASE5_TESTING_GUIDE.md`
- Migration SQL: `supabase/migrations/20250126_create_smart_context_memory.sql`

## 🎯 Next: Testing

After deployment, follow: `docs/PHASE5_TESTING_GUIDE.md`

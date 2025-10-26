# Chat Templates Testing Guide

## Overview

Chat Templates & Presets feature allows users to save and reuse conversation templates with variable substitution support. This guide covers testing and deployment steps.

## ✅ Implementation Status

- **Database Migration:** Created (`supabase/migrations/20250126_create_chat_templates.sql`)
- **API Endpoints:** Complete (4 REST endpoints)
- **UI Components:** Complete (selector, dialog, settings)
- **Integration:** Complete (chat input + settings page)
- **TypeScript Errors:** 0 ✅

## 🚀 Deployment Steps

### Step 1: Execute Supabase Migration

**Option A: Via Supabase Dashboard (Recommended)**

1. Log in to [Supabase Dashboard](https://app.supabase.com)
2. Navigate to your project → **SQL Editor**
3. Click **New Query**
4. Copy content from `supabase/migrations/20250126_create_chat_templates.sql`
5. Paste into editor and click **Run**
6. Verify success message

**Option B: Via Supabase CLI**

```bash
# If you have Supabase CLI configured
cd /home/ngixdev/zulu
supabase db push

# Or apply specific migration
supabase db reset
```

**What This Creates:**

- `chat_templates` table with 15 columns
- 5 performance indexes (user_id, category, full-text search)
- 4 RLS policies (SELECT, INSERT, UPDATE, DELETE)
- 2 functions (update timestamp, increment usage)
- 8 system templates (Coding, Writing, Analysis, etc.)

### Step 2: Verify Database Schema

Run this query in Supabase SQL Editor:

```sql
-- Check table exists
SELECT table_name
FROM information_schema.tables
WHERE table_name = 'chat_templates';

-- Verify system templates seeded
SELECT id, name, category, is_system
FROM chat_templates
WHERE is_system = true;

-- Should return 8 rows:
-- 1. Coding Assistant
-- 2. Code Review Expert
-- 3. Writing Coach
-- 4. Analysis Expert
-- 5. Brainstorming Partner
-- 6. Learning Tutor
-- 7. Debug Assistant
-- 8. Product Manager
```

Expected result: 8 system templates

### Step 3: Verify RLS Policies

```sql
-- Check policies exist
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE tablename = 'chat_templates';

-- Should return 4 policies:
-- 1. chat_templates_select_policy
-- 2. chat_templates_insert_policy
-- 3. chat_templates_update_policy
-- 4. chat_templates_delete_policy
```

## 🧪 Testing Checklist

### A. System Templates (No Login Required)

**Test 1: View System Templates**

1. Navigate to chat page
2. Click FileText icon (Templates button) in chat input
3. Verify 8 system templates appear
4. Check categories: All, Coding, Writing, Analysis, Creative, Education, Business, Custom

**Expected Result:**

- All 8 templates visible
- Categories filter works
- Search works (try "coding", "review")

**Test 2: Apply Template with Variables**

1. Click "Coding Assistant" template
2. Verify dialog opens with 2 variables: `language`, `focus`
3. Fill: language="Python", focus="FastAPI"
4. Click Submit
5. Verify content appears in chat input with values substituted

**Expected Result:**

```
You are an expert Python developer specializing in FastAPI...
```

**Test 3: Apply Template without Variables**

1. Select a template with no {{variables}}
2. Verify it applies directly (no dialog)
3. Content appears immediately in input

**Expected Result:** Instant apply, no dialog

### B. Custom Templates (Login Required)

**Test 4: Create Custom Template**

1. Login to your account
2. Open Settings → Templates tab
3. Click "Create Template"
4. Fill form:
   - Name: "API Testing"
   - Description: "Test REST APIs"
   - Content: "Test the {{method}} endpoint {{endpoint}} with these parameters: {{params}}"
   - Category: Coding
   - Tags: api, testing, rest
5. Click Create
6. Verify template appears in list

**Expected Result:**

- Template saved
- Toast notification "Template created successfully"
- Appears in custom templates list

**Test 5: Edit Custom Template**

1. In Settings → Templates
2. Click Edit (pencil icon) on your template
3. Change name to "API Testing v2"
4. Add variable: `{{auth_token}}`
5. Click Update

**Expected Result:**

- Changes saved
- Variable count badge updates (3 → 4 variables)
- Toast notification shown

**Test 6: Delete Custom Template**

1. Click Delete (trash icon)
2. Confirm deletion in prompt
3. Verify template removed from list

**Expected Result:**

- Template deleted
- Toast notification "Template deleted successfully"
- No longer appears in list

**Test 7: Duplicate Template**

1. Click Duplicate (copy icon) on any template
2. Verify form opens with "(Copy)" suffix
3. Edit name and save
4. Verify 2 separate templates exist

**Expected Result:** New independent copy created

### C. Variable Substitution

**Test 8: Multiple Variables**

1. Create template with 3+ variables
2. Apply from chat input
3. Fill all variable fields
4. Verify all substituted correctly

**Template Example:**

```
Create a {{language}} {{project_type}} that {{functionality}} using {{framework}}.
```

**Fill:**

- language: "Python"
- project_type: "REST API"
- functionality: "manages user authentication"
- framework: "FastAPI"

**Expected Result:**

```
Create a Python REST API that manages user authentication using FastAPI.
```

**Test 9: Required vs Optional Variables**

1. Leave a variable field empty
2. Verify submit button disabled
3. Fill all fields
4. Verify submit enabled

**Expected Result:** Validation prevents incomplete submission

### D. Search & Filter

**Test 10: Search Templates**

1. Open template selector
2. Type "coding" in search
3. Verify only matching templates shown
4. Clear search
5. Verify all templates return

**Expected Result:** Live search filtering works

**Test 11: Category Filter**

1. Click "Coding" category tab
2. Verify only coding templates shown
3. Click "All"
4. Verify all templates return

**Expected Result:** Category filtering works

**Test 12: Combined Search + Category**

1. Select "Writing" category
2. Type "coach" in search
3. Verify "Writing Coach" appears

**Expected Result:** Combined filters work together

### E. Public Templates

**Test 13: Create Public Template**

1. Create template with "Make public" checked
2. Save template
3. Login with different account
4. Verify template appears in shared/public list

**Expected Result:** Public templates visible to all users

**Test 14: Public vs Private Visibility**

1. Create 2 templates: 1 public, 1 private
2. Login as different user
3. Verify only public template visible

**Expected Result:** RLS policies enforce privacy

### F. Edge Cases

**Test 15: Very Long Template (>1000 chars)**

1. Create template with 1500+ character content
2. Save and apply
3. Verify preview truncated
4. Verify full content applied to chat

**Expected Result:** Preview shows "..." but full content applies

**Test 16: Special Characters in Variables**

1. Create: `{{user_name}} said: "Hello {{target}}"`
2. Fill with special chars: `O'Brien`, `"Admin"`
3. Verify proper escaping

**Expected Result:** No syntax errors, clean substitution

**Test 17: Duplicate Variable Names**

1. Create: `{{name}} loves {{name}}`
2. Fill: name="Alice"
3. Verify both replaced: `Alice loves Alice`

**Expected Result:** All instances replaced

**Test 18: Empty Content**

1. Try creating template with empty content
2. Verify validation error
3. Must be ≥10 characters

**Expected Result:** Validation prevents save

**Test 19: Name Too Short**

1. Try creating template with 1-2 char name
2. Verify validation error
3. Must be ≥3 characters

**Expected Result:** Validation prevents save

## 📊 Performance Testing

**Test 20: Load Time**

1. Create 50+ custom templates
2. Open template selector
3. Measure load time
4. Should be <1 second

**Expected Result:** React Query cache works, fast loading

**Test 21: Search Performance**

1. With 50+ templates
2. Type search query
3. Verify instant filtering
4. No lag or freezing

**Expected Result:** Client-side filtering is instant

## 🐛 Bug Reports

If you encounter issues:

1. **Check Browser Console** (F12)

   - Look for API errors
   - Check network tab for failed requests

2. **Check TypeScript Errors**

   ```bash
   cd /home/ngixdev/zulu
   npm run build
   ```

3. **Check Supabase Logs**

   - Dashboard → Logs → API Logs
   - Check for RLS policy errors

4. **Common Issues:**
   - "Cannot read chat_templates": Migration not executed
   - "Access denied": RLS policy issue or not logged in
   - "Template not found": Cache issue, refresh page

## ✅ Success Criteria

All features working if:

- ✅ 8 system templates visible to all users
- ✅ Logged-in users can create/edit/delete custom templates
- ✅ Variable substitution works correctly
- ✅ Search and category filters work
- ✅ Settings page displays templates
- ✅ Chat input integration works
- ✅ Public templates shared correctly
- ✅ RLS policies enforce privacy
- ✅ No TypeScript errors
- ✅ No console errors

## 📝 Notes

- **Migration Rollback:** If needed, drop table: `DROP TABLE chat_templates CASCADE;`
- **Reset System Templates:** Re-run migration INSERT statements
- **Cache Issues:** Clear browser cache or use incognito mode
- **API Keys:** Template creation requires authentication (Supabase)

## 🎯 Next Steps After Testing

1. **Commit Changes** (see git commands below)
2. **Deploy to Production** (if using Vercel/other hosting)
3. **Update Documentation** (README.md with template feature)
4. **User Announcement** (if applicable)

## 📦 Git Commit Commands

```bash
cd /home/ngixdev/zulu

# Commit 1: Database & API
git add supabase/migrations/20250126_create_chat_templates.sql
git add app/api/templates/route.ts
git add app/types/database.types.ts
git commit -m "feat: Add chat templates database schema and API

- Create chat_templates table with RLS policies
- Seed 8 system templates (Coding, Writing, Analysis, etc.)
- Build REST API for CRUD operations
- Support variable extraction and substitution
- Add TypeScript types for templates"

# Commit 2: UI Components & Integration
git add lib/templates/
git add components/templates/
git add app/components/chat-input/chat-input.tsx
git commit -m "feat: Add template selector UI and chat integration

- Create TemplateSelector component with search/categories
- Build TemplateVariablesDialog for variable input
- Add React Query hooks for data management
- Integrate template button into chat input
- Support {{variable}} syntax substitution
- 8 template categories with icons"

# Commit 3: Settings UI & Documentation
git add app/components/layout/settings/templates/
git add app/components/layout/settings/settings-content.tsx
git add DEVELOPMENT_ROADMAP.md
git add docs/CHAT_TEMPLATES_TESTING.md
git commit -m "feat: Add template management in settings

- Create Templates tab in settings
- Build template CRUD interface
- Enable create/edit/delete custom templates
- Add template preview and testing
- Update roadmap: Phase 5 complete (50% overall)
- Add comprehensive testing guide"

# Push all commits
git push origin main
```

## 🔗 Related Documentation

- API Reference: `/app/api/templates/route.ts` (inline comments)
- Component Docs: `/components/templates/` (JSDoc comments)
- Database Schema: `/supabase/migrations/20250126_create_chat_templates.sql`
- Development Roadmap: `/DEVELOPMENT_ROADMAP.md` (Phase 5)

---

**Testing Date:** ******\_******  
**Tested By:** ******\_******  
**Migration Executed:** ⬜ Yes ⬜ No  
**All Tests Passed:** ⬜ Yes ⬜ No  
**Issues Found:** ******\_******

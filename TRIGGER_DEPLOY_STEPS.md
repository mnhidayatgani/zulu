# Deploy Database Trigger - Quick Guide

## ✅ STEP 1: Open Supabase SQL Editor

**Click this URL:**
https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/sql/new

---

## ✅ STEP 2: Copy SQL Code

**File location:** `/home/ngixdev/zulu/supabase/migrations/20251025_create_user_profile_trigger.sql`

**Quick copy command:**
```bash
cat /home/ngixdev/zulu/supabase/migrations/20251025_create_user_profile_trigger.sql
```

**Or manually select and copy all 170 lines from the SQL file in your editor.**

---

## ✅ STEP 3: Execute in Supabase

1. **Paste** all SQL code into the SQL Editor
2. Click **"RUN"** button (or press `Ctrl+Enter`)
3. Wait for confirmation: **"Success. No rows returned"**

---

## ✅ STEP 4: Verify Triggers Created

Run this verification query in SQL Editor (New Query):

```sql
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_timing
FROM information_schema.triggers
WHERE trigger_schema = 'auth'
  AND event_object_table = 'users'
ORDER BY trigger_name;
```

**Expected Result (2 rows):**
- `on_auth_user_created` - INSERT - users - AFTER
- `on_auth_user_deleted` - DELETE - users - AFTER

---

## ✅ STEP 5: Test the Trigger (Optional)

### Quick Test via App:
1. Go to: http://localhost:3000/auth
2. Sign up with test email: `trigger-test@example.com`
3. Check Supabase Dashboard → Authentication → Users (should see new user)
4. Check Supabase Dashboard → Table Editor → `users` table (profile auto-created)
5. Check Supabase Dashboard → Table Editor → `user_preferences` table (preferences auto-created)

### Or Test via SQL Query:
```sql
-- Create test user
INSERT INTO auth.users (id, email, raw_user_meta_data)
VALUES (
  gen_random_uuid(),
  'sql-test@example.com',
  '{"display_name": "SQL Test User"}'::jsonb
);

-- Verify profile was auto-created
SELECT 
  u.id,
  u.email,
  u.display_name,
  u.premium,
  p.layout,
  p.multi_model_enabled
FROM public.users u
LEFT JOIN public.user_preferences p ON u.id = p.user_id
WHERE u.email = 'sql-test@example.com';
```

---

## 🎯 After Completion

Type **"done"** or **"selesai"** in chat to proceed to next task!

**Next Tasks:**
- Task #8: Configure Email Provider in Supabase
- Task #9: End-to-End Authentication Testing
- Task #10: Password Strength Indicator

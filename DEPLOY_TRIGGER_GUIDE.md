# Deploy Database Trigger to Supabase

## Quick Deploy via Supabase Dashboard (RECOMMENDED)

### Step 1: Get the SQL
```bash
cat /home/ngixdev/zulu/supabase/migrations/20251025_create_user_profile_trigger.sql
```

### Step 2: Open Supabase SQL Editor
https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/sql/new

### Step 3: Execute
1. Copy all SQL content from Step 1
2. Paste into SQL Editor
3. Click "Run" button
4. Verify success (should see "Success. No rows returned")

### Step 4: Verify Triggers Created
Run this verification query in SQL Editor:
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

Expected output:
- `on_auth_user_created` - INSERT - auth.users - AFTER
- `on_auth_user_deleted` - DELETE - auth.users - AFTER

---

## Alternative: Deploy via psql CLI

### Prerequisites
1. Install PostgreSQL client:
```bash
sudo apt update && sudo apt install -y postgresql-client
```

2. Get database password from Supabase Dashboard:
   - Go to: https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/settings/database
   - Under "Connection string" → "URI" → Click "Show" → Copy password

### Deploy Command
```bash
# Replace [YOUR-PASSWORD] with actual password from dashboard
export PGPASSWORD='[YOUR-PASSWORD]'

psql "postgresql://postgres.zibnljsmvdlkdzytiuhm:${PGPASSWORD}@aws-0-us-west-1.pooler.supabase.com:5432/postgres" \
  -f /home/ngixdev/zulu/supabase/migrations/20251025_create_user_profile_trigger.sql
```

### Verify
```bash
psql "postgresql://postgres.zibnljsmvdlkdzytiuhm:${PGPASSWORD}@aws-0-us-west-1.pooler.supabase.com:5432/postgres" \
  -c "SELECT trigger_name FROM information_schema.triggers WHERE trigger_schema = 'auth' AND event_object_table = 'users';"
```

---

## Test the Trigger

### Option 1: Via Application
1. Open http://localhost:3000/auth
2. Sign up with new email: test-trigger@example.com
3. Verify in Supabase Dashboard → Authentication → Users (user should exist)
4. Check in Supabase Dashboard → Table Editor → users (profile should be auto-created)
5. Check in Supabase Dashboard → Table Editor → user_preferences (preferences should be auto-created)

### Option 2: Via SQL Query
```sql
-- Check if profile was created for specific user
SELECT 
  u.id,
  u.email,
  u.display_name,
  u.premium,
  p.layout,
  p.multi_model_enabled
FROM public.users u
LEFT JOIN public.user_preferences p ON u.id = p.user_id
WHERE u.email = 'test-trigger@example.com';
```

---

## Troubleshooting

### If trigger doesn't fire:
1. Check function exists:
```sql
SELECT proname FROM pg_proc WHERE proname = 'handle_new_user';
```

2. Check trigger exists:
```sql
SELECT trigger_name FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';
```

3. Manually trigger for existing user:
```sql
-- Find orphaned auth users without profiles
SELECT au.id, au.email 
FROM auth.users au 
LEFT JOIN public.users pu ON au.id = pu.id 
WHERE pu.id IS NULL;

-- Create profile manually (replace with actual user ID)
INSERT INTO public.users (id, email, display_name, premium)
SELECT id, email, split_part(email, '@', 1), false
FROM auth.users
WHERE id = '[USER-ID-FROM-ABOVE]';
```

---

## Status
- [ ] Trigger deployed to Supabase
- [ ] Verification query executed
- [ ] Test user created
- [ ] Profile auto-created confirmed

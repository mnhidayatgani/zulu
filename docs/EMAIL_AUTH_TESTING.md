# Email Authentication Testing Guide

## Prerequisites

Before testing, ensure:

1. ✅ **Development Server Running**
   ```bash
   npm run dev
   # Should be accessible at http://localhost:3001
   ```

2. ✅ **Database Trigger Deployed**
   - SQL migration executed in Supabase SQL Editor
   - Trigger `on_auth_user_created` is active
   - Function `handle_new_user()` exists

3. ✅ **Supabase Email Configuration** (Optional for dev testing)
   - Email provider enabled (if you want real confirmation emails)
   - OR disable email confirmation for quick testing

## Test Scenarios

### Scenario 1: Sign Up with Email (Development Mode)

**Goal:** Test user registration flow without email confirmation

**Steps:**

1. **Disable Email Confirmation** (for quick testing):
   ```sql
   -- Run in Supabase SQL Editor
   -- This allows signup without email verification
   UPDATE auth.config 
   SET confirm_email = false 
   WHERE id = 'auth';
   ```

2. **Open Login Page:**
   ```
   http://localhost:3001/auth
   ```

3. **Click "Create Account" Tab**

4. **Fill Form:**
   - Email: `test1@example.com`
   - Password: `Test123!@#` (min 6 chars)
   - Display Name: `Test User One`

5. **Click "Sign Up"**

6. **Expected Result:**
   - ✅ No error message
   - ✅ Redirect to `/` (home/chat page)
   - ✅ User logged in automatically

7. **Verify in Supabase Dashboard:**
   ```sql
   -- Check auth.users
   SELECT id, email, email_confirmed_at, created_at
   FROM auth.users
   WHERE email = 'test1@example.com';

   -- Check public.users (auto-created by trigger)
   SELECT id, email, display_name, anonymous, premium
   FROM public.users
   WHERE email = 'test1@example.com';

   -- Check user_preferences (auto-created by trigger)
   SELECT user_id, layout, multi_model_enabled
   FROM public.user_preferences
   WHERE user_id = (SELECT id FROM public.users WHERE email = 'test1@example.com');
   ```

8. **Expected Database State:**
   - ✅ 1 row in `auth.users`
   - ✅ 1 row in `public.users` (same ID)
   - ✅ 1 row in `public.user_preferences` (same user_id)
   - ✅ `display_name` = "Test User One"
   - ✅ `premium` = false
   - ✅ `anonymous` = false

---

### Scenario 2: Sign In with Existing Email

**Goal:** Test login flow with existing credentials

**Prerequisites:** Complete Scenario 1 first

**Steps:**

1. **Sign Out:**
   - Click user menu → Sign Out
   - OR clear cookies/localStorage
   - OR open incognito window

2. **Open Login Page:**
   ```
   http://localhost:3001/auth
   ```

3. **Click "Sign In" Tab** (default)

4. **Fill Form:**
   - Email: `test1@example.com`
   - Password: `Test123!@#`

5. **Click "Sign In"**

6. **Expected Result:**
   - ✅ No error message
   - ✅ Redirect to `/` (home/chat page)
   - ✅ User logged in
   - ✅ Display name appears in header

7. **Verify Session:**
   ```javascript
   // Open browser console (F12)
   // Check localStorage for Supabase session
   localStorage.getItem('sb-zibnljsmvdlkdzytiuhm-auth-token')
   ```

---

### Scenario 3: Sign Up with Email Confirmation Enabled

**Goal:** Test full production flow with email verification

**Prerequisites:** Real email address (Gmail, Outlook, etc.)

**Steps:**

1. **Enable Email Confirmation:**
   - Go to: https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/auth/providers
   - Authentication → Providers → Email
   - Check "Confirm email"
   - Click "Save"

2. **Configure Redirect URL:**
   - Authentication → URL Configuration
   - Site URL: `http://localhost:3001`
   - Redirect URLs: `http://localhost:3001/auth/callback`

3. **Open Login Page:**
   ```
   http://localhost:3001/auth
   ```

4. **Click "Create Account" Tab**

5. **Fill Form with REAL Email:**
   - Email: `your-real-email@gmail.com`
   - Password: `SecurePass123!`
   - Display Name: `Your Name`

6. **Click "Sign Up"**

7. **Expected Result:**
   - ✅ Message: "Check your email to confirm your account"
   - ✅ OR auto-redirect (depending on Supabase config)

8. **Check Email Inbox:**
   - Look for email from Supabase
   - Subject: "Confirm Your Email"
   - Click confirmation link

9. **After Clicking Link:**
   - ✅ Redirect to `http://localhost:3001/auth/callback`
   - ✅ Then redirect to `/`
   - ✅ User logged in automatically

10. **Verify Email Confirmed:**
    ```sql
    SELECT email, email_confirmed_at
    FROM auth.users
    WHERE email = 'your-real-email@gmail.com';
    
    -- email_confirmed_at should have a timestamp
    ```

---

### Scenario 4: Error Handling Tests

**Goal:** Verify validation and error messages

#### Test 4a: Invalid Email Format

**Steps:**
1. Open `/auth`
2. Enter email: `notanemail`
3. Enter password: `Test123`
4. Click "Sign Up"

**Expected:**
- ✅ Error message: "Invalid email format" (client-side)
- OR Supabase error displayed

#### Test 4b: Password Too Short

**Steps:**
1. Open `/auth`
2. Enter email: `test@example.com`
3. Enter password: `12345` (less than 6 chars)
4. Click "Sign Up"

**Expected:**
- ✅ Error message: "Password must be at least 6 characters"

#### Test 4c: Duplicate Email

**Steps:**
1. Open `/auth`
2. Enter email: `test1@example.com` (already exists from Scenario 1)
3. Enter password: `Test123!`
4. Click "Sign Up"

**Expected:**
- ✅ Error message: "User already registered"
- OR similar Supabase error

#### Test 4d: Wrong Password on Sign In

**Steps:**
1. Open `/auth`
2. Click "Sign In" tab
3. Enter email: `test1@example.com`
4. Enter password: `WrongPassword123`
5. Click "Sign In"

**Expected:**
- ✅ Error message: "Invalid login credentials"

#### Test 4e: Non-existent Email on Sign In

**Steps:**
1. Open `/auth`
2. Click "Sign In" tab
3. Enter email: `nonexistent@example.com`
4. Enter password: `AnyPassword123`
5. Click "Sign In"

**Expected:**
- ✅ Error message: "Invalid login credentials"

---

### Scenario 5: Database Trigger Validation

**Goal:** Verify trigger creates user profile correctly

**Steps:**

1. **Create Test User via Supabase Dashboard:**
   - Go to: https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/auth/users
   - Click "Add User"
   - Email: `trigger-test@example.com`
   - Password: `TriggerTest123!`
   - Auto Confirm: YES
   - User Metadata:
     ```json
     {
       "display_name": "Trigger Test User"
     }
     ```
   - Click "Create User"

2. **Check if Trigger Fired:**
   ```sql
   -- Check public.users
   SELECT id, email, display_name, created_at
   FROM public.users
   WHERE email = 'trigger-test@example.com';
   
   -- Should return 1 row with:
   -- - display_name = "Trigger Test User"
   -- - created_at = recent timestamp
   
   -- Check user_preferences
   SELECT user_id, layout, multi_model_enabled
   FROM public.user_preferences
   WHERE user_id = (SELECT id FROM public.users WHERE email = 'trigger-test@example.com');
   
   -- Should return 1 row with:
   -- - layout = 'default'
   -- - multi_model_enabled = false
   ```

3. **Expected Result:**
   - ✅ User profile auto-created in `public.users`
   - ✅ User preferences auto-created in `public.user_preferences`
   - ✅ Display name extracted from metadata
   - ✅ Default values applied (premium=false, anonymous=false)

---

### Scenario 6: Google OAuth Still Works

**Goal:** Ensure existing Google login is not broken

**Steps:**

1. **Sign Out** (if logged in)

2. **Open Login Page:**
   ```
   http://localhost:3001/auth
   ```

3. **Click "Continue with Google" Button**

4. **Expected Result:**
   - ✅ Redirect to Google OAuth consent screen
   - ✅ Select Google account
   - ✅ Redirect back to app
   - ✅ User logged in
   - ✅ User profile auto-created by trigger

5. **Verify:**
   ```sql
   SELECT id, email, display_name, anonymous
   FROM public.users
   WHERE email = 'your-google-email@gmail.com';
   
   -- Should have:
   -- - display_name from Google profile OR email username
   -- - anonymous = false
   ```

---

## Automation Testing Script

For automated testing, create a test script:

```typescript
// test/auth-flow.spec.ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

describe('Email Authentication Flow', () => {
  const testEmail = `test-${Date.now()}@example.com`
  const testPassword = 'TestPassword123!'
  const testDisplayName = 'Test User'

  test('Sign up with email and password', async () => {
    const { data, error } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          display_name: testDisplayName
        }
      }
    })

    expect(error).toBeNull()
    expect(data.user).toBeDefined()
    expect(data.user?.email).toBe(testEmail)
  })

  test('Verify user profile was created', async () => {
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', testEmail)
      .single()

    expect(user).toBeDefined()
    expect(user.display_name).toBe(testDisplayName)
    expect(user.premium).toBe(false)
  })

  test('Sign in with email and password', async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword
    })

    expect(error).toBeNull()
    expect(data.session).toBeDefined()
    expect(data.user?.email).toBe(testEmail)
  })

  test('Invalid credentials should fail', async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: 'WrongPassword'
    })

    expect(error).toBeDefined()
    expect(error?.message).toContain('Invalid')
  })
})
```

Run with:
```bash
npm test -- auth-flow.spec.ts
```

---

## Checklist

Use this checklist to track testing progress:

### Basic Functionality
- [ ] Sign up with email/password works
- [ ] Sign in with email/password works
- [ ] Display name is saved correctly
- [ ] User redirected to chat page after auth
- [ ] Google OAuth still works

### Database Trigger
- [ ] User profile auto-created in `public.users`
- [ ] User preferences auto-created in `public.user_preferences`
- [ ] Display name extracted from metadata
- [ ] Default values applied correctly
- [ ] No duplicate profile errors

### Error Handling
- [ ] Invalid email format shows error
- [ ] Short password shows error
- [ ] Duplicate email shows error
- [ ] Wrong password shows error
- [ ] Non-existent user shows error

### Email Confirmation (Production)
- [ ] Confirmation email received
- [ ] Confirmation link works
- [ ] User can't sign in before confirming
- [ ] User can sign in after confirming
- [ ] `email_confirmed_at` timestamp set

### Security
- [ ] Password not visible in network tab
- [ ] Session token stored securely
- [ ] CSRF protection active
- [ ] Rate limiting works (if implemented)

### UX
- [ ] Loading states work
- [ ] Error messages are user-friendly
- [ ] Form validation is immediate
- [ ] Toggle between sign in/sign up works
- [ ] Auto-redirect after success

---

## Troubleshooting

### Issue: "User already registered" but can't sign in

**Solution:**
```sql
-- Check if user exists in auth but not in public
SELECT au.id, au.email, pu.id as profile_id
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE au.email = 'problem-email@example.com';

-- If profile_id is NULL, manually trigger profile creation:
SELECT public.handle_new_user();
```

### Issue: Email confirmation email not received

**Checklist:**
1. Email provider enabled in Supabase?
2. SMTP configured (or using Supabase default)?
3. Check spam folder
4. Verify email address is correct
5. Check Supabase logs: Authentication → Logs

### Issue: Trigger not firing

**Debug:**
```sql
-- Check if trigger exists
SELECT * FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- Check if function exists
SELECT * FROM pg_proc
WHERE proname = 'handle_new_user';

-- Re-create trigger if needed
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

### Issue: "Invalid redirect URL"

**Fix:**
1. Go to: Supabase → Authentication → URL Configuration
2. Add to Redirect URLs:
   ```
   http://localhost:3001/*
   http://localhost:3001/auth/callback
   ```
3. Site URL: `http://localhost:3001`

---

## Next Steps After Testing

Once all tests pass:

1. ✅ Mark Task #3 as complete
2. Move to Task #4: Password Reset
3. Fix any bugs found during testing
4. Document edge cases
5. Update user documentation

---

## Test Results Log

Document your test results here:

```
Date: _______________
Tester: _______________

Scenario 1 (Sign Up): [ ] PASS [ ] FAIL
Notes: _______________________________________________

Scenario 2 (Sign In): [ ] PASS [ ] FAIL
Notes: _______________________________________________

Scenario 3 (Email Confirm): [ ] PASS [ ] FAIL
Notes: _______________________________________________

Scenario 4 (Errors): [ ] PASS [ ] FAIL
Notes: _______________________________________________

Scenario 5 (Trigger): [ ] PASS [ ] FAIL
Notes: _______________________________________________

Scenario 6 (Google OAuth): [ ] PASS [ ] FAIL
Notes: _______________________________________________

Overall Status: [ ] ALL PASS [ ] NEEDS FIXES

Critical Issues:
- _______________________________________________
- _______________________________________________

Minor Issues:
- _______________________________________________
- _______________________________________________
```

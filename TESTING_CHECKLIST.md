# Task #9: End-to-End Authentication Testing

## 🧪 Test Scenarios

### Scenario 1: Email Signup Flow ✅

**Test:** New user registration with email confirmation

**Steps:**
1. Open app: http://localhost:3000/auth
2. Click "Sign up" tab
3. Fill form:
   - Email: `test-user-001@example.com`
   - Password: `TestPass123!`
   - Display Name: `Test User 001`
4. Click "Sign up"
5. Check for confirmation message
6. Check email inbox (or Supabase logs)
7. Click confirmation link
8. Verify redirected to app
9. Verify user logged in

**Expected Results:**
- ✅ Sign up button enabled after form filled
- ✅ Success message: "Check your email for confirmation link"
- ✅ User created in auth.users (email unconfirmed)
- ✅ Profile created in public.users (via trigger)
- ✅ Preferences created in public.user_preferences (via trigger)
- ✅ After confirmation: email_confirmed_at populated
- ✅ Auto-login after confirmation

**Verification SQL:**
```sql
-- Check user in auth.users
SELECT id, email, email_confirmed_at, created_at 
FROM auth.users 
WHERE email = 'test-user-001@example.com';

-- Check profile auto-created
SELECT id, email, display_name, premium, created_at
FROM public.users
WHERE email = 'test-user-001@example.com';

-- Check preferences auto-created
SELECT user_id, layout, multi_model_enabled
FROM public.user_preferences
WHERE user_id = (SELECT id FROM public.users WHERE email = 'test-user-001@example.com');
```

---

### Scenario 2: Email Login Flow ✅

**Test:** Login with confirmed email account

**Steps:**
1. Open: http://localhost:3000/auth
2. Fill login form:
   - Email: `test-user-001@example.com`
   - Password: `TestPass123!`
3. Click "Sign in"
4. Verify redirect to home
5. Verify user session active
6. Check sidebar shows user info

**Expected Results:**
- ✅ Login successful
- ✅ Redirect to `/` (home page)
- ✅ Session cookie set
- ✅ User info in header/sidebar
- ✅ Chat functionality accessible

---

### Scenario 3: Password Reset Flow ✅

**Test:** Reset password via email

**Steps:**
1. Open: http://localhost:3000/auth/forgot-password
2. Enter email: `test-user-001@example.com`
3. Click "Send reset link"
4. Check success message
5. Check email inbox (or Supabase logs)
6. Click reset link in email
7. Should redirect to: http://localhost:3000/auth/reset-password
8. Enter new password: `NewPass456!`
9. Confirm password: `NewPass456!`
10. Click "Reset password"
11. Verify success and auto-redirect
12. Test login with new password

**Expected Results:**
- ✅ Reset email sent successfully
- ✅ Email contains valid reset link
- ✅ Reset link contains valid session token
- ✅ New password form displayed
- ✅ Password updated successfully
- ✅ Auto-redirect after reset (2s delay)
- ✅ Can login with new password
- ✅ Cannot login with old password

---

### Scenario 4: Superuser Login ✅

**Test:** Login with superuser account

**Steps:**
1. Open: http://localhost:3000/auth
2. Login with:
   - Email: `root@mnhidayatgani.me`
   - Password: `RW*@rl4%D2F#o8ak3rDK5%wp`
3. Verify login successful
4. Check user has premium features

**Expected Results:**
- ✅ Login successful
- ✅ Premium badge visible
- ✅ All features unlocked
- ✅ No rate limits

---

### Scenario 5: Profile Auto-Creation ✅

**Test:** Verify database triggers working

**Steps:**
1. Create new test user via dashboard or signup
2. Check database for auto-created records

**Verification SQL:**
```sql
-- Check orphaned auth users (should be 0)
SELECT au.id, au.email, au.created_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL
  AND au.email IS NOT NULL;

-- Check all users have profiles
SELECT 
  au.email as auth_email,
  pu.email as profile_email,
  pu.display_name,
  up.layout
FROM auth.users au
JOIN public.users pu ON au.id = pu.id
JOIN public.user_preferences up ON au.id = up.user_id
ORDER BY au.created_at DESC
LIMIT 10;
```

**Expected Results:**
- ✅ No orphaned auth users
- ✅ All auth.users have matching public.users
- ✅ All users have user_preferences
- ✅ Display names populated correctly

---

## 🤖 Automated Testing

### Run Automated Test Script

```bash
# Test signup, login, profile creation
node scripts/test-email-auth.js
```

**What it tests:**
- Email signup API
- Profile creation trigger
- Login API
- Session management
- Error handling

---

## 📊 Manual Testing Checklist

### UI Testing:
- [ ] Sign up form validation (email format, password length)
- [ ] Error messages display correctly
- [ ] Loading states work
- [ ] Success messages clear
- [ ] Redirect after auth works
- [ ] Session persists on refresh
- [ ] Logout works correctly

### Email Testing:
- [ ] Confirmation email received
- [ ] Reset email received
- [ ] Email links work
- [ ] Email templates look good
- [ ] Sender shows correctly

### Database Testing:
- [ ] Triggers fire on signup
- [ ] Profiles auto-created
- [ ] Preferences auto-created
- [ ] Cleanup works on user delete
- [ ] No duplicate records

### Security Testing:
- [ ] Cannot access protected routes when logged out
- [ ] Session expires correctly
- [ ] CSRF protection working
- [ ] Password requirements enforced
- [ ] Email confirmation required

---

## 🐛 Common Issues & Fixes

### Issue 1: No confirmation email
**Cause:** Email provider not enabled or rate limited
**Fix:** 
- Check Supabase Dashboard → Auth → Providers → Email (enabled?)
- Check rate limits (3 emails/hour on free tier)
- Check spam folder

### Issue 2: Confirmation link doesn't work
**Cause:** Redirect URL not configured
**Fix:**
- Supabase Dashboard → Auth → URL Configuration
- Add `http://localhost:3000/auth/callback` to allowed URLs

### Issue 3: Profile not auto-created
**Cause:** Database trigger not deployed
**Fix:**
- Re-run trigger deployment (Task #7)
- Check trigger exists: `SELECT trigger_name FROM information_schema.triggers WHERE trigger_name = 'on_auth_user_created';`

### Issue 4: Password reset fails
**Cause:** Session token expired or invalid
**Fix:**
- Reset links expire in 1 hour
- Request new reset link
- Check Supabase logs for errors

---

## ✅ Test Results Summary

After completing all tests, fill this in:

**Scenario 1 - Email Signup:** ⬜ PASS / ⬜ FAIL  
**Scenario 2 - Email Login:** ⬜ PASS / ⬜ FAIL  
**Scenario 3 - Password Reset:** ⬜ PASS / ⬜ FAIL  
**Scenario 4 - Superuser Login:** ⬜ PASS / ⬜ FAIL  
**Scenario 5 - Profile Auto-Creation:** ⬜ PASS / ⬜ FAIL  

**Overall Status:** ⬜ ALL PASS / ⬜ SOME ISSUES

**Issues Found:**
1. 
2. 
3. 

**Next Steps:**
- [ ] Fix any failing tests
- [ ] Document any bugs
- [ ] Update code if needed
- [ ] Re-test after fixes

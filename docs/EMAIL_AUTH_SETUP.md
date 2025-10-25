# Email/Password Authentication Setup

## Overview

Project sekarang mendukung 2 metode autentikasi:
1. ✅ **Email/Password** - Traditional email authentication
2. ✅ **Google OAuth** - Social login dengan Google

## Features

### Email/Password Authentication
- ✅ Sign Up dengan email dan password
- ✅ Sign In dengan existing account
- ✅ Display name (optional saat sign up)
- ✅ Password minimal 6 karakter
- ✅ Email confirmation (jika enabled di Supabase)
- ✅ Error handling yang user-friendly
- ✅ Auto-redirect setelah successful login

### UI Features
- ✅ Toggle antara Sign In dan Sign Up mode
- ✅ Form validation
- ✅ Loading states
- ✅ Error messages yang jelas
- ✅ Responsive design
- ✅ Accessibility (labels, autocomplete, etc.)

## Supabase Configuration

### Enable Email Authentication

1. **Go to Supabase Dashboard**
   ```
   https://supabase.com/dashboard/project/YOUR_PROJECT_ID
   ```

2. **Navigate to Authentication > Providers**

3. **Enable Email Provider:**
   - Toggle "Email" provider ON
   - Configure settings:
     - ✅ Enable email confirmations (recommended for production)
     - ✅ Enable signup (allow new users)
     - ✅ Secure email change (recommended)

4. **Email Templates (Optional):**
   - Navigate to Authentication > Email Templates
   - Customize:
     - Confirmation email
     - Password reset email
     - Email change confirmation

### Disable Email Confirmation (Development Only)

For testing purposes, you can disable email confirmation:

1. Go to Authentication > Providers > Email
2. Uncheck "Enable email confirmations"
3. Save

**⚠️ Warning:** Always enable email confirmation in production!

## User Flow

### Sign Up Flow

```
1. User enters email, password, (optional) display name
2. Click "Create Account"
3. If email confirmation enabled:
   - Check email for confirmation link
   - Click confirmation link
   - Redirect to login
   - Sign in with credentials
4. If email confirmation disabled:
   - Auto signed in
   - Redirect to homepage
```

### Sign In Flow

```
1. User enters email and password
2. Click "Sign In"
3. If credentials valid:
   - Create session
   - Redirect to homepage
4. If invalid:
   - Show error message
   - User can retry
```

## API Functions

### New Functions in `lib/api.ts`

```typescript
// Sign in with email/password
signInWithEmail(supabase, email, password)

// Sign up with email/password
signUpWithEmail(supabase, email, password, displayName?)
```

### Usage Example

```typescript
import { signInWithEmail, signUpWithEmail } from "@/lib/api"
import { createClient } from "@/lib/supabase/client"

// Sign In
const supabase = createClient()
const data = await signInWithEmail(supabase, "user@example.com", "password123")

// Sign Up
const data = await signUpWithEmail(
  supabase, 
  "user@example.com", 
  "password123",
  "John Doe" // optional display name
)
```

## Login Page Features

### URL
```
http://localhost:3000/auth
```

### Form Fields

**Sign In Mode:**
- Email (required)
- Password (required, min 6 chars)

**Sign Up Mode:**
- Display Name (optional)
- Email (required)
- Password (required, min 6 chars)

### Buttons
- Primary: "Sign In" / "Create Account"
- Toggle: Switch between Sign In and Sign Up
- Google: "Continue with Google"

## Error Handling

### User-Friendly Error Messages

| Error | User Message |
|-------|-------------|
| Invalid credentials | "Invalid email or password. Please try again." |
| Email not confirmed | "Please confirm your email address before signing in." |
| Email already exists | "This email is already registered. Please sign in instead." |
| Password too short | "Password must be at least 6 characters" |
| Missing fields | "Please fill in all required fields" |
| Generic error | Original error message |

## Testing

### Test Sign Up

1. Go to http://localhost:3000/auth
2. Click "Don't have an account? Sign up"
3. Enter email, password, optional name
4. Click "Create Account"
5. Check email for confirmation (if enabled)
6. Confirm and sign in

### Test Sign In

1. Go to http://localhost:3000/auth
2. Enter existing email and password
3. Click "Sign In"
4. Should redirect to homepage

### Test with Superuser

The superuser account created earlier can be used:

```
Email: root@mnhidayatgani.me
Password: RW*@rl4%D2F#o8ak3rDK5%wp
```

**Note:** This password was set via Supabase Admin API, so it should work immediately without email confirmation.

## Security Best Practices

### Password Requirements
- ✅ Minimum 6 characters (enforced)
- 🔄 Can be increased in form validation
- 🔄 Can add complexity requirements (uppercase, numbers, symbols)

### Recommendations
1. **Enable Email Confirmation** in production
2. **Use HTTPS** in production
3. **Implement Rate Limiting** on auth endpoints
4. **Add CAPTCHA** for signup (optional)
5. **Enable 2FA** for sensitive accounts
6. **Regular Security Audits**

## Troubleshooting

### User Can't Sign In

**Problem:** "Invalid email or password"

**Solutions:**
1. Check credentials are correct
2. Verify email is confirmed (if required)
3. Check Supabase dashboard: Authentication > Users
4. Try password reset

### Email Confirmation Not Received

**Problem:** User didn't get confirmation email

**Solutions:**
1. Check spam folder
2. Verify SMTP settings in Supabase
3. Check email templates in Supabase
4. Temporarily disable email confirmation for testing

### Auto-Created User Not in Database

**Problem:** User authenticated but no profile in `users` table

**Solution:**
1. Check database triggers
2. Manually create user profile:
   ```sql
   INSERT INTO users (id, email, premium, anonymous)
   VALUES ('user-id', 'email@example.com', false, false);
   ```

## Database Setup

### Required Tables

The `users` table must exist with proper structure:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  display_name TEXT,
  anonymous BOOLEAN DEFAULT false,
  premium BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  -- ... other fields
);
```

### Triggers (Recommended)

Auto-create user profile on signup:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name, anonymous, premium)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email),
    false,
    false
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

## Next Steps

### Enhancements
- [ ] Password reset functionality
- [ ] Email change functionality
- [ ] Remember me checkbox
- [ ] Social login (GitHub, Facebook, etc.)
- [ ] Two-factor authentication (2FA)
- [ ] Magic link authentication
- [ ] Account settings page

### UI Improvements
- [ ] Password strength indicator
- [ ] Show/hide password toggle
- [ ] Animated form transitions
- [ ] Better loading states
- [ ] Success messages

## Reference

- **Login Page:** `app/auth/login-page.tsx`
- **API Functions:** `lib/api.ts`
- **Supabase Client:** `lib/supabase/client.ts`
- **Database Schema:** `app/types/database.types.ts`

---

**Status:** ✅ IMPLEMENTED  
**Date:** October 25, 2025  
**Version:** 1.0.0

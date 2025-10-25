# Supabase Email Authentication Configuration

## Task #1: Enable Email Confirmation

This guide will help you configure Supabase for email/password authentication with proper email confirmation.

## Step 1: Enable Email Provider

### Via Supabase Dashboard

1. **Login to Supabase Dashboard**
   ```
   https://supabase.com/dashboard
   ```

2. **Select Your Project**
   - Project: `zibnljsmvdlkdzytiuhm`
   - URL: https://zibnljsmvdlkdzytiuhm.supabase.co

3. **Navigate to Authentication**
   - Sidebar → Authentication → Providers

4. **Configure Email Provider**
   
   **Enable Email Provider:**
   - Toggle "Email" to ON ✅
   
   **Settings:**
   - ✅ **Enable email signup** - Allow new users to register
   - ✅ **Confirm email** - Require email confirmation (RECOMMENDED for production)
   - ✅ **Secure email change** - Require confirmation for email changes
   - ✅ **Enable email OTP** - Optional, for passwordless login

## Step 2: Configure Email Templates

### Navigate to Email Templates
Authentication → Email Templates

### 1. Confirmation Email

**Subject:** `Confirm your signup`

**Body Template:**
```html
<h2>Confirm your signup</h2>

<p>Follow this link to confirm your user:</p>
<p><a href="{{ .ConfirmationURL }}">Confirm your email</a></p>

<p>Or copy and paste this URL into your browser:</p>
<p>{{ .ConfirmationURL }}</p>

<p>This link expires in 24 hours.</p>

<p>If you didn't sign up for Zulu.Chat, you can safely ignore this email.</p>

<p>Best regards,<br>The Zulu.Chat Team</p>
```

**Customization Tips:**
- Add your logo
- Customize colors to match brand
- Add footer with links to Terms/Privacy

### 2. Password Reset Email

**Subject:** `Reset your password`

**Body Template:**
```html
<h2>Reset your password</h2>

<p>Follow this link to reset the password for your user:</p>
<p><a href="{{ .ConfirmationURL }}">Reset Password</a></p>

<p>Or copy and paste this URL into your browser:</p>
<p>{{ .ConfirmationURL }}</p>

<p>This link expires in 1 hour.</p>

<p>If you didn't request a password reset, you can safely ignore this email.</p>

<p>Best regards,<br>The Zulu.Chat Team</p>
```

### 3. Email Change Confirmation

**Subject:** `Confirm email address change`

**Body Template:**
```html
<h2>Confirm email address change</h2>

<p>Follow this link to confirm the update of your email from {{ .Email }} to {{ .NewEmail }}:</p>
<p><a href="{{ .ConfirmationURL }}">Change Email</a></p>

<p>Or copy and paste this URL into your browser:</p>
<p>{{ .ConfirmationURL }}</p>

<p>This link expires in 24 hours.</p>

<p>If you didn't request this change, please contact support immediately.</p>

<p>Best regards,<br>The Zulu.Chat Team</p>
```

## Step 3: Configure SMTP Settings (Optional but Recommended)

By default, Supabase uses its own email service, but for production, use custom SMTP.

### Navigate to SMTP Settings
Authentication → Settings → SMTP Settings

### Recommended Providers

#### Option 1: SendGrid
```
SMTP Host: smtp.sendgrid.net
SMTP Port: 587
SMTP User: apikey
SMTP Password: <your-sendgrid-api-key>
Sender Email: noreply@yourdomain.com
Sender Name: Zulu.Chat
```

#### Option 2: AWS SES
```
SMTP Host: email-smtp.us-east-1.amazonaws.com
SMTP Port: 587
SMTP User: <your-aws-access-key>
SMTP Password: <your-aws-secret-key>
Sender Email: noreply@yourdomain.com
Sender Name: Zulu.Chat
```

#### Option 3: Mailgun
```
SMTP Host: smtp.mailgun.org
SMTP Port: 587
SMTP User: postmaster@your-domain.mailgun.org
SMTP Password: <your-mailgun-password>
Sender Email: noreply@yourdomain.com
Sender Name: Zulu.Chat
```

## Step 4: Configure Redirect URLs

### Navigate to URL Configuration
Authentication → URL Configuration

### Add Redirect URLs

**Site URL:**
```
Development: http://localhost:3001
Production: https://your-domain.com
```

**Redirect URLs (Allowed):**
```
http://localhost:3001/auth/callback
http://localhost:3000/auth/callback
https://your-domain.com/auth/callback
```

**Email Redirect URLs:**
```
http://localhost:3001/auth/confirm
http://localhost:3000/auth/confirm
https://your-domain.com/auth/confirm
```

## Step 5: Test Email Confirmation

### Development Testing (Disable Confirmation)

For quick testing, temporarily disable email confirmation:

1. Go to Authentication → Providers
2. Uncheck "Confirm email"
3. Save

Users will be auto-confirmed and can sign in immediately.

### Production Testing (Enable Confirmation)

1. Go to Authentication → Providers
2. Check "Confirm email" ✅
3. Save

**Test Flow:**
1. Sign up with test email
2. Check inbox for confirmation email
3. Click confirmation link
4. Verify redirect to app
5. Sign in with credentials

## Step 6: Security Best Practices

### Rate Limiting
```
Authentication → Settings → Rate Limiting
- Enable rate limiting
- Max attempts: 5 per hour per IP
```

### Password Policy
```
Authentication → Settings → Password Policy
- Minimum length: 6 characters (current)
- Recommended: 8+ characters
- Optional: Require uppercase, numbers, symbols
```

### Session Settings
```
Authentication → Settings → Session
- JWT Expiry: 3600 seconds (1 hour)
- Refresh Token Rotation: Enabled
- Reuse Interval: 10 seconds
```

## Verification Checklist

- [ ] Email provider enabled
- [ ] Email confirmation enabled (for production)
- [ ] Confirmation email template customized
- [ ] Password reset email template customized
- [ ] Email change template customized
- [ ] SMTP configured (optional but recommended)
- [ ] Redirect URLs added
- [ ] Site URL configured
- [ ] Rate limiting enabled
- [ ] Password policy set
- [ ] Test email sent successfully
- [ ] Confirmation link works
- [ ] Reset password works

## Troubleshooting

### Email Not Received

**Check Spam Folder:**
- Supabase default emails may go to spam
- Custom SMTP reduces this

**Verify Email Settings:**
```sql
-- Check user email confirmation status
SELECT id, email, email_confirmed_at, confirmation_sent_at
FROM auth.users
WHERE email = 'test@example.com';
```

**Resend Confirmation:**
1. Go to Authentication → Users
2. Find user
3. Click "..." → Resend confirmation email

### Confirmation Link Not Working

**Check Redirect URLs:**
- Ensure callback URL is whitelisted
- Verify URL in email matches allowed URLs

**Check Link Expiry:**
- Confirmation links expire in 24 hours
- Reset links expire in 1 hour

### SMTP Errors

**Check Credentials:**
- Verify SMTP username/password
- Test SMTP connection manually

**Check Port:**
- Use 587 for TLS
- Use 465 for SSL
- Port 25 often blocked

## Environment Variables

Update `.env.local` if needed:

```bash
# Already configured
NEXT_PUBLIC_SUPABASE_URL=https://zibnljsmvdlkdzytiuhm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Next Steps

After configuring Supabase:

1. **Test sign up flow** with real email
2. **Verify confirmation email** arrives
3. **Test password reset** flow
4. **Move to Task #2**: Create database trigger
5. **Move to Task #3**: End-to-end testing

## Reference

- **Supabase Dashboard:** https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm
- **Auth Docs:** https://supabase.com/docs/guides/auth
- **Email Templates:** https://supabase.com/docs/guides/auth/auth-email-templates

---

**Status:** ✅ CONFIGURATION GUIDE COMPLETE  
**Next:** Configure in Supabase Dashboard  
**Task:** #1 Enable Email Confirmation

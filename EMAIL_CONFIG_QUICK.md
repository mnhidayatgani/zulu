# Task #8: Configure Email Provider - Quick Setup

## ⚡ 5-Minute Quick Setup (Recommended for now)

### Step 1: Open Email Provider Settings
🔗 **URL:** https://supabase.com/dashboard/project/zibnljsmvdlkdzytiuhm/auth/providers

### Step 2: Enable Email Provider

Scroll to **"Email"** section and configure:

```
✅ Enable Email Provider: ON

Settings:
✅ Enable email signup: ON
✅ Confirm email: ON (Important!)
✅ Secure email change: ON
⬜ Enable email OTP: OFF (optional, can enable later)
```

**Click "Save"**

---

### Step 3: Configure Email Templates (Optional for MVP)

Navigate to: **Authentication → Email Templates**

#### Quick Template Updates:

**1. Confirmation Email:**
- Subject: `Confirm your signup - Zulu.Chat`
- Body: (Keep default for now, or customize later)

**2. Password Reset:**
- Subject: `Reset your password - Zulu.Chat`
- Body: (Keep default for now)

**3. Magic Link:**
- Subject: `Your Magic Link - Zulu.Chat`
- Body: (Keep default for now)

> **Note:** Supabase provides good default templates. You can customize them later when you have time.

---

## ✅ Verification Steps

### Test Email Configuration:

1. **Go to your app:** http://localhost:3000/auth

2. **Sign up with new email:**
   - Email: `test-email@yourdomain.com`
   - Password: `TestPass123!`
   - Display Name: `Email Test User`

3. **Check email inbox:**
   - Should receive "Confirm your signup" email
   - Click confirmation link
   - Should redirect to app with confirmed account

4. **Test password reset:**
   - Go to: http://localhost:3000/auth/forgot-password
   - Enter email: `test-email@yourdomain.com`
   - Check inbox for reset email
   - Click link, set new password

---

## 📋 Current Supabase Email Settings

**Default Supabase Email Service:**
- Sender: `noreply@mail.app.supabase.io`
- Rate limit: 3 emails per hour (per user)
- Free tier: Up to 10,000 emails/month

**For Production (Later):**
- Configure custom SMTP (SendGrid, AWS SES, Mailgun)
- Custom sender domain
- Higher rate limits
- Better deliverability

Full guide: `docs/SUPABASE_EMAIL_CONFIG.md`

---

## 🎯 Expected Result

After configuration:

✅ New users receive confirmation email
✅ Password reset flow works end-to-end
✅ Email change requires confirmation
✅ Database triggers auto-create profiles
✅ All authentication flows functional

---

## 🚨 Common Issues

### Issue 1: No email received
**Solution:**
- Check spam folder
- Verify email provider is enabled
- Check Supabase logs: Dashboard → Logs → Auth

### Issue 2: Confirmation link doesn't work
**Solution:**
- Check redirect URLs: Dashboard → Auth → URL Configuration
- Verify site URL: `http://localhost:3000` (development)
- For production: Add your domain

### Issue 3: Rate limit exceeded
**Solution:**
- Free tier: 3 emails/hour per user
- Wait 1 hour or configure custom SMTP

---

## ⏭️ After Completion

Type **"done"** to proceed to:
- **Task #9:** End-to-End Authentication Testing

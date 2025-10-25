# Superuser Management Guide

## Overview

This guide explains how to create and manage superuser accounts for the Zulu Chat application. Superusers have administrative privileges including:

- ✅ **Premium Access** - Unlimited message quotas
- ✅ **Full Feature Access** - All AI models and features enabled
- ✅ **Management Capabilities** - Can manage all aspects of the application

## Creating a Superuser

### Prerequisites

1. Supabase project set up and running
2. Environment variables configured:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE` (admin key)

### Quick Start

Run the superuser creation script:

```bash
npm run create-superuser
```

This will:
1. Create or update auth user with email `root@mnhidayatgani.me`
2. Generate a secure random password
3. Set up user profile with premium access
4. Configure default preferences
5. Display login credentials

### Custom Password (Optional)

To set a custom password instead of auto-generated:

```bash
SUPERUSER_PASSWORD="YourSecurePassword123!" npm run create-superuser
```

## Login Information

### Default Superuser Account

```
Email:    root@mnhidayatgani.me
Password: (generated and displayed after creation)
```

### Login URL

**Development:**
```
http://localhost:3000/auth/login
```

**Production:**
```
https://your-domain.com/auth/login
```

## Superuser Privileges

### Database Access

The superuser account has the following settings in the database:

```sql
-- users table
{
  email: 'root@mnhidayatgani.me',
  display_name: 'Root Administrator',
  anonymous: false,
  premium: true,              -- ✅ Premium access
  message_count: 0,
  daily_message_count: 0,
  daily_pro_message_count: 0
}

-- user_preferences table
{
  layout: 'default',
  prompt_suggestions: true,
  show_tool_invocations: true,
  show_conversation_previews: true,
  multi_model_enabled: true,  -- ✅ Multi-model enabled
  hidden_models: []           -- All models visible
}
```

### Available Features

1. **Chat Features:**
   - Unlimited daily messages
   - All AI models accessible
   - Multi-model conversations
   - File uploads
   - Photography Studio access

2. **AI Providers:**
   - OpenAI (GPT-4, GPT-3.5, DALL-E 3)
   - Anthropic (Claude 3 Opus, Sonnet, Haiku)
   - Google (Gemini Pro, Ultra)
   - XAI (Grok)
   - Mistral AI
   - Perplexity
   - OpenRouter
   - Ollama (local models)

3. **Special Features:**
   - Photography Suite (DALL-E 3 integration)
   - Face Protection System
   - Vision AI (GPT-4V, Claude 3 Vision)
   - Custom system prompts
   - Chat history management
   - Project organization

## Security Best Practices

### Password Management

1. **Save Credentials Securely:**
   ```bash
   # After running create-superuser, save output to secure location
   npm run create-superuser > superuser-credentials.txt
   chmod 600 superuser-credentials.txt
   ```

2. **Use Password Manager:**
   - Store credentials in 1Password, LastPass, or similar
   - Never commit credentials to version control
   - Rotate password periodically

3. **Change Password:**
   ```bash
   # Generate new password and update
   SUPERUSER_PASSWORD="NewSecurePassword123!" npm run create-superuser
   ```

### Access Control

1. **Limit Superuser Access:**
   - Only create superuser accounts for trusted administrators
   - Use regular user accounts for day-to-day operations
   - Enable 2FA on Supabase dashboard

2. **Monitor Activity:**
   - Check Supabase logs regularly
   - Monitor authentication events
   - Review database changes

## Troubleshooting

### Script Fails to Run

**Error: Missing environment variables**
```bash
❌ Error: Missing required environment variables
   Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE
```

**Solution:**
```bash
# Check .env.local file exists and contains:
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE=your_service_role_key  # Not anon key!
```

### User Already Exists

If the user already exists, the script will update the existing account:

```
⚠️  User already exists in auth, fetching existing user...
✅ Found existing user: abc-123-def
✅ Updated existing auth user
```

### Cannot Login

1. **Check Credentials:**
   - Verify email is exactly `root@mnhidayatgani.me`
   - Check password (case-sensitive)
   - No extra spaces in credentials

2. **Check Email Confirmation:**
   - Script auto-confirms email
   - Check Supabase dashboard: Authentication > Users
   - Verify "Email Confirmed" is checked

3. **Check Supabase Connection:**
   ```bash
   # Test health endpoint
   curl http://localhost:3000/api/health
   ```

### Database Connection Issues

```bash
# Verify Supabase credentials
node -e "
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);
supabase.from('users').select('count').then(console.log);
"
```

## Manual Creation (Alternative Method)

If the script doesn't work, create superuser manually:

### 1. Create User in Supabase Dashboard

1. Go to Supabase Dashboard > Authentication > Users
2. Click "Add User"
3. Email: `root@mnhidayatgani.me`
4. Password: Your secure password
5. Auto Confirm User: ✅ Checked
6. Click "Create User"

### 2. Update Database

Run this SQL in Supabase SQL Editor:

```sql
-- Get the user ID from auth.users
SELECT id, email FROM auth.users WHERE email = 'root@mnhidayatgani.me';

-- Insert into users table (replace USER_ID with actual ID)
INSERT INTO users (
  id,
  email,
  display_name,
  anonymous,
  premium,
  message_count,
  daily_message_count,
  daily_pro_message_count,
  created_at,
  last_active_at
) VALUES (
  'USER_ID',
  'root@mnhidayatgani.me',
  'Root Administrator',
  false,
  true,
  0,
  0,
  0,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  premium = true,
  display_name = 'Root Administrator';

-- Create user preferences
INSERT INTO user_preferences (
  user_id,
  layout,
  prompt_suggestions,
  show_tool_invocations,
  show_conversation_previews,
  multi_model_enabled,
  hidden_models,
  created_at,
  updated_at
) VALUES (
  'USER_ID',
  'default',
  true,
  true,
  true,
  true,
  '{}',
  NOW(),
  NOW()
) ON CONFLICT (user_id) DO UPDATE SET
  multi_model_enabled = true,
  hidden_models = '{}';
```

## Changing Superuser Email

To use a different email, edit the script:

```typescript
// scripts/create-superuser.ts
const SUPERUSER_EMAIL = 'your-email@example.com'  // Change this
const SUPERUSER_NAME = 'Your Name'                // Change this
```

Then run:
```bash
npm run create-superuser
```

## Additional Superusers

To create multiple admin accounts:

1. Copy the script to a new file:
   ```bash
   cp scripts/create-superuser.ts scripts/create-admin.ts
   ```

2. Edit the new file with different email

3. Add npm script:
   ```json
   "create-admin": "npx tsx scripts/create-admin.ts"
   ```

4. Run:
   ```bash
   npm run create-admin
   ```

## Revoking Superuser Access

To remove superuser privileges:

```sql
-- Remove premium access
UPDATE users 
SET premium = false 
WHERE email = 'root@mnhidayatgani.me';
```

To delete superuser completely:

```sql
-- Delete from users table (cascade will handle related data)
DELETE FROM users WHERE email = 'root@mnhidayatgani.me';

-- Delete from auth.users (Supabase Dashboard > Authentication > Users > Delete)
```

## Testing Superuser Account

### 1. Login Test

```bash
# Start the application
npm run dev

# Open browser
open http://localhost:3000/auth/login

# Login with credentials displayed by script
```

### 2. Feature Test

After login:
1. ✅ Create new chat
2. ✅ Test all AI models
3. ✅ Test Photography Studio
4. ✅ Upload files
5. ✅ Enable multi-model mode
6. ✅ Check message quotas (should be unlimited)

### 3. API Test

```bash
# Get user profile (replace TOKEN with actual auth token)
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/user-preferences
```

## Support

If you encounter issues:

1. Check Supabase logs: Dashboard > Logs
2. Check application logs: `docker compose logs -f`
3. Verify environment variables: `cat .env.local`
4. Test database connection
5. Review this guide's troubleshooting section

## Reference

- **Script Location:** `scripts/create-superuser.ts`
- **Database Schema:** `app/types/database.types.ts`
- **Auth Configuration:** `lib/supabase/`
- **User Management:** Supabase Dashboard > Authentication

---

**Last Updated:** October 25, 2025  
**Version:** 1.0.0

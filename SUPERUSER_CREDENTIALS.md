# Superuser Account Created

**Date:** October 25, 2025  
**Status:** ✅ SUCCESS

## Account Details

```
User ID:  1ef21188-8cc9-4284-af43-480195094d7c
Email:    root@mnhidayatgani.me
Name:     Root Administrator
Password: RW*@rl4%D2F#o8ak3rDK5%wp
```

## Privileges

- ✅ Premium Access (unlimited messages)
- ✅ All AI Models Enabled
- ✅ Multi-Model Mode Enabled
- ✅ Photography Studio Access
- ✅ Face Protection System Access
- ✅ All Features Unlocked

## Login Information

### Development
```
URL: http://localhost:3000/auth
```

### Production
```
URL: https://your-domain.com/auth
```

## Database Records

### auth.users
```json
{
  "id": "1ef21188-8cc9-4284-af43-480195094d7c",
  "email": "root@mnhidayatgani.me",
  "email_confirmed_at": "2025-10-25T...",
  "user_metadata": {
    "display_name": "Root Administrator",
    "role": "superuser"
  }
}
```

### users
```json
{
  "id": "1ef21188-8cc9-4284-af43-480195094d7c",
  "email": "root@mnhidayatgani.me",
  "display_name": "Root Administrator",
  "anonymous": false,
  "premium": true,
  "message_count": 0,
  "daily_message_count": 0,
  "daily_pro_message_count": 0
}
```

### user_preferences
```json
{
  "user_id": "1ef21188-8cc9-4284-af43-480195094d7c",
  "layout": "default",
  "prompt_suggestions": true,
  "show_tool_invocations": true,
  "show_conversation_previews": true,
  "multi_model_enabled": true,
  "hidden_models": []
}
```

## Security Reminders

⚠️ **IMPORTANT:**
1. Save password in secure password manager
2. Never commit credentials to git
3. Change password periodically
4. Enable 2FA on Supabase dashboard
5. Monitor login activity regularly

## Next Steps

1. **Login to Application:**
   ```bash
   # Start app if not running
   npm run dev
   
   # Or use Docker
   docker compose up -d
   ```

2. **Test Superuser Access:**
   - Login at http://localhost:3000/auth/login
   - Create test chat
   - Test all AI models
   - Test Photography Studio
   - Verify unlimited message quota

3. **Secure the Account:**
   - Store credentials in 1Password/LastPass
   - Delete this file after saving credentials
   - Consider changing password to custom one:
     ```bash
     SUPERUSER_PASSWORD="YourCustomPassword" node scripts/create-superuser.js
     ```

## Password Management

### Change Password
```bash
# Set custom password
SUPERUSER_PASSWORD="NewSecurePassword123!" node scripts/create-superuser.js
```

### Reset Password (if lost)
1. Go to Supabase Dashboard
2. Authentication > Users
3. Find user: root@mnhidayatgani.me
4. Click "..." > Send Password Recovery
5. Or use script to reset:
   ```bash
   node scripts/create-superuser.js  # Creates new password
   ```

## Troubleshooting

### Cannot Login
- Verify email is exactly: `root@mnhidayatgani.me`
- Check password (case-sensitive, no spaces)
- Verify email is confirmed in Supabase Dashboard

### Features Not Working
- Check user.premium = true in database
- Verify user_preferences.multi_model_enabled = true
- Check API keys are configured in .env.local

### Database Issues
- Run script again to update: `node scripts/create-superuser.js`
- Check Supabase logs for errors
- Verify SERVICE_ROLE key is correct

## Reference

- **Script:** `scripts/create-superuser.js`
- **Guide:** `docs/SUPERUSER_GUIDE.md`
- **Database Schema:** `app/types/database.types.ts`
- **Supabase:** https://zibnljsmvdlkdzytiuhm.supabase.co

---

**⚠️  DELETE THIS FILE AFTER SAVING CREDENTIALS SECURELY**

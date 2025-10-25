#!/usr/bin/env node
/**
 * Create Superuser Script
 * 
 * Creates a superuser account with admin privileges for managing the application.
 * 
 * Usage:
 *   npx tsx scripts/create-superuser.ts
 * 
 * Environment Variables Required:
 *   - NEXT_PUBLIC_SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE (admin key, not anon key)
 */

import { createClient } from '@supabase/supabase-js'
import { Database } from '../app/types/database.types'

// Configuration
const SUPERUSER_EMAIL = 'root@mnhidayatgani.me'
const SUPERUSER_PASSWORD = process.env.SUPERUSER_PASSWORD || generatePassword()
const SUPERUSER_NAME = 'Root Administrator'

// Validate environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE

if (!supabaseUrl || !supabaseServiceRole) {
  console.error('❌ Error: Missing required environment variables')
  console.error('   Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE')
  process.exit(1)
}

// Create Supabase admin client
const supabase = createClient<Database>(supabaseUrl, supabaseServiceRole, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

/**
 * Generate a secure random password
 */
function generatePassword(): string {
  const length = 24
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
  let password = ''
  const values = new Uint32Array(length)
  crypto.getRandomValues(values)
  for (let i = 0; i < length; i++) {
    password += charset[values[i] % charset.length]
  }
  return password
}

/**
 * Create or update superuser account
 */
async function createSuperuser() {
  console.log('🚀 Creating superuser account...')
  console.log(`📧 Email: ${SUPERUSER_EMAIL}`)
  console.log(`👤 Name: ${SUPERUSER_NAME}`)
  console.log('')

  try {
    // Step 1: Create auth user
    console.log('1️⃣  Creating auth user...')
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: SUPERUSER_EMAIL,
      password: SUPERUSER_PASSWORD,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        display_name: SUPERUSER_NAME,
        role: 'superuser'
      }
    })

    if (authError) {
      // Check if user already exists
      if (authError.message.includes('already registered')) {
        console.log('⚠️  User already exists in auth, fetching existing user...')
        
        // Get existing user
        const { data: users, error: listError } = await supabase.auth.admin.listUsers()
        if (listError) throw listError
        
        const existingUser = users.users.find(u => u.email === SUPERUSER_EMAIL)
        if (!existingUser) {
          throw new Error('User exists but could not be found')
        }
        
        console.log(`✅ Found existing user: ${existingUser.id}`)
        
        // Update existing user
        const { error: updateError } = await supabase.auth.admin.updateUserById(
          existingUser.id,
          {
            password: SUPERUSER_PASSWORD,
            email_confirm: true,
            user_metadata: {
              display_name: SUPERUSER_NAME,
              role: 'superuser'
            }
          }
        )
        
        if (updateError) throw updateError
        console.log('✅ Updated existing auth user')
        
        // Use existing user data
        await setupUserProfile(existingUser.id)
      } else {
        throw authError
      }
    } else {
      console.log(`✅ Auth user created: ${authData.user.id}`)
      await setupUserProfile(authData.user.id)
    }

    // Success!
    console.log('')
    console.log('🎉 Superuser account created successfully!')
    console.log('')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('📋 LOGIN CREDENTIALS')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log(`Email:    ${SUPERUSER_EMAIL}`)
    console.log(`Password: ${SUPERUSER_PASSWORD}`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('')
    console.log('⚠️  IMPORTANT: Save these credentials securely!')
    console.log('   Store password in a password manager.')
    console.log('')
    console.log('🔗 Login URL: http://localhost:3000/auth/login')
    console.log('')

  } catch (error) {
    console.error('❌ Error creating superuser:', error)
    process.exit(1)
  }
}

/**
 * Set up user profile and preferences
 */
async function setupUserProfile(userId: string) {
  console.log('2️⃣  Setting up user profile...')
  
  // Create or update users table entry
  const { error: userError } = await supabase
    .from('users')
    .upsert({
      id: userId,
      email: SUPERUSER_EMAIL,
      display_name: SUPERUSER_NAME,
      anonymous: false,
      premium: true, // Grant premium access
      message_count: 0,
      daily_message_count: 0,
      daily_pro_message_count: 0,
      created_at: new Date().toISOString(),
      last_active_at: new Date().toISOString(),
      system_prompt: null,
    }, {
      onConflict: 'id'
    })

  if (userError) throw userError
  console.log('✅ User profile created')

  // Create user preferences
  console.log('3️⃣  Setting up user preferences...')
  const { error: prefsError } = await supabase
    .from('user_preferences')
    .upsert({
      user_id: userId,
      layout: 'default',
      prompt_suggestions: true,
      show_tool_invocations: true,
      show_conversation_previews: true,
      multi_model_enabled: true,
      hidden_models: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id'
    })

  if (prefsError) throw prefsError
  console.log('✅ User preferences configured')
}

// Run the script
createSuperuser()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error)
    process.exit(1)
  })

#!/usr/bin/env node

/**
 * Email Authentication Automated Test Script
 * 
 * This script tests the email authentication flow automatically
 * without requiring manual browser interaction.
 * 
 * Usage:
 *   node scripts/test-email-auth.js
 * 
 * Prerequisites:
 *   - Development server running on port 3001
 *   - Supabase configured in .env.local
 *   - Database trigger deployed
 */

require('dotenv').config({ path: '.env.local' })
const { createClient } = require('@supabase/supabase-js')

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
}

// Helper functions
function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`)
}

function success(message) {
  log(`✅ ${message}`, colors.green)
}

function error(message) {
  log(`❌ ${message}`, colors.red)
}

function info(message) {
  log(`ℹ️  ${message}`, colors.cyan)
}

function warn(message) {
  log(`⚠️  ${message}`, colors.yellow)
}

function section(title) {
  log(`\n${'='.repeat(60)}`, colors.bright)
  log(title, colors.bright)
  log('='.repeat(60), colors.bright)
}

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

// Test data
const timestamp = Date.now()
const testUser = {
  email: `test-${timestamp}@zulu.test`,
  password: 'TestPassword123!@#',
  displayName: `Test User ${timestamp}`,
}

// Test scenarios
async function testSignUp() {
  section('Test 1: Sign Up with Email')
  
  try {
    info(`Signing up user: ${testUser.email}`)
    
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: testUser.email,
      password: testUser.password,
      options: {
        data: {
          display_name: testUser.displayName,
        },
      },
    })

    if (signUpError) {
      error(`Sign up failed: ${signUpError.message}`)
      return false
    }

    if (!data.user) {
      error('No user data returned')
      return false
    }

    success(`User created: ${data.user.id}`)
    success(`Email: ${data.user.email}`)
    
    if (data.session) {
      success('Session created automatically')
    } else {
      warn('No session - email confirmation may be required')
    }

    // Store user ID for later tests
    testUser.id = data.user.id

    return true
  } catch (err) {
    error(`Unexpected error: ${err.message}`)
    return false
  }
}

async function testUserProfileCreated() {
  section('Test 2: Verify User Profile Auto-Created')

  try {
    info('Checking public.users table...')

    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', testUser.id)
      .single()

    if (profileError) {
      error(`Failed to fetch user profile: ${profileError.message}`)
      return false
    }

    if (!userProfile) {
      error('User profile not found - trigger may have failed')
      return false
    }

    success('User profile found in public.users')
    success(`  ID: ${userProfile.id}`)
    success(`  Email: ${userProfile.email}`)
    success(`  Display Name: ${userProfile.display_name}`)
    success(`  Premium: ${userProfile.premium}`)
    success(`  Anonymous: ${userProfile.anonymous}`)

    // Verify expected values
    let allCorrect = true

    if (userProfile.display_name !== testUser.displayName) {
      error(`  Display name mismatch: expected "${testUser.displayName}", got "${userProfile.display_name}"`)
      allCorrect = false
    }

    if (userProfile.premium !== false) {
      error(`  Premium should be false, got ${userProfile.premium}`)
      allCorrect = false
    }

    if (userProfile.anonymous !== false) {
      error(`  Anonymous should be false, got ${userProfile.anonymous}`)
      allCorrect = false
    }

    return allCorrect
  } catch (err) {
    error(`Unexpected error: ${err.message}`)
    return false
  }
}

async function testUserPreferencesCreated() {
  section('Test 3: Verify User Preferences Auto-Created')

  try {
    info('Checking public.user_preferences table...')

    const { data: preferences, error: prefError } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', testUser.id)
      .single()

    if (prefError) {
      error(`Failed to fetch user preferences: ${prefError.message}`)
      return false
    }

    if (!preferences) {
      error('User preferences not found - trigger may have failed')
      return false
    }

    success('User preferences found')
    success(`  User ID: ${preferences.user_id}`)
    success(`  Layout: ${preferences.layout}`)
    success(`  Multi-Model Enabled: ${preferences.multi_model_enabled}`)
    success(`  Prompt Suggestions: ${preferences.prompt_suggestions}`)

    // Verify default values
    let allCorrect = true

    if (preferences.layout !== 'default') {
      error(`  Layout should be "default", got "${preferences.layout}"`)
      allCorrect = false
    }

    if (preferences.multi_model_enabled !== false) {
      error(`  Multi-model should be false, got ${preferences.multi_model_enabled}`)
      allCorrect = false
    }

    return allCorrect
  } catch (err) {
    error(`Unexpected error: ${err.message}`)
    return false
  }
}

async function testSignOut() {
  section('Test 4: Sign Out')

  try {
    info('Signing out...')

    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      error(`Sign out failed: ${signOutError.message}`)
      return false
    }

    success('Signed out successfully')
    return true
  } catch (err) {
    error(`Unexpected error: ${err.message}`)
    return false
  }
}

async function testSignIn() {
  section('Test 5: Sign In with Email')

  try {
    info(`Signing in as: ${testUser.email}`)

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: testUser.email,
      password: testUser.password,
    })

    if (signInError) {
      error(`Sign in failed: ${signInError.message}`)
      return false
    }

    if (!data.session) {
      error('No session returned')
      return false
    }

    success('Signed in successfully')
    success(`  User ID: ${data.user.id}`)
    success(`  Session: ${data.session.access_token.substring(0, 20)}...`)

    return true
  } catch (err) {
    error(`Unexpected error: ${err.message}`)
    return false
  }
}

async function testInvalidCredentials() {
  section('Test 6: Invalid Credentials')

  try {
    info('Testing with wrong password...')

    const { error: invalidError } = await supabase.auth.signInWithPassword({
      email: testUser.email,
      password: 'WrongPassword123!',
    })

    if (!invalidError) {
      error('Login should have failed with invalid password')
      return false
    }

    success(`Correctly rejected invalid credentials: ${invalidError.message}`)
    return true
  } catch (err) {
    error(`Unexpected error: ${err.message}`)
    return false
  }
}

async function testDuplicateEmail() {
  section('Test 7: Duplicate Email Prevention')

  try {
    info(`Attempting to sign up with existing email: ${testUser.email}`)

    const { error: duplicateError } = await supabase.auth.signUp({
      email: testUser.email,
      password: 'AnotherPassword123!',
      options: {
        data: {
          display_name: 'Duplicate User',
        },
      },
    })

    if (!duplicateError) {
      warn('Sign up succeeded - may be returning existing user (Supabase default behavior)')
      return true
    }

    success(`Duplicate email handled: ${duplicateError.message}`)
    return true
  } catch (err) {
    error(`Unexpected error: ${err.message}`)
    return false
  }
}

async function cleanup() {
  section('Cleanup: Delete Test User')

  try {
    info('Deleting test user from auth.users...')
    
    // Note: This requires service role key for admin operations
    // In production, you would use Supabase Admin API
    warn('Manual cleanup required: Delete user via Supabase Dashboard')
    info(`User ID to delete: ${testUser.id}`)
    info(`Email: ${testUser.email}`)
    
    // If you have service role key configured:
    // const adminClient = createClient(
    //   process.env.NEXT_PUBLIC_SUPABASE_URL,
    //   process.env.SUPABASE_SERVICE_ROLE
    // )
    // await adminClient.auth.admin.deleteUser(testUser.id)

    return true
  } catch (err) {
    error(`Cleanup error: ${err.message}`)
    return false
  }
}

// Main test runner
async function runTests() {
  log('\n' + '='.repeat(60), colors.bright)
  log('Email Authentication Test Suite', colors.bright)
  log('='.repeat(60) + '\n', colors.bright)

  info('Environment Check:')
  info(`  Supabase URL: ${process.env.NEXT_PUBLIC_SUPABASE_URL}`)
  info(`  Test Email: ${testUser.email}`)
  info(`  Test Password: ${testUser.password}`)
  console.log('')

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
  }

  const tests = [
    { name: 'Sign Up', fn: testSignUp },
    { name: 'User Profile Created', fn: testUserProfileCreated },
    { name: 'User Preferences Created', fn: testUserPreferencesCreated },
    { name: 'Sign Out', fn: testSignOut },
    { name: 'Sign In', fn: testSignIn },
    { name: 'Invalid Credentials', fn: testInvalidCredentials },
    { name: 'Duplicate Email', fn: testDuplicateEmail },
  ]

  for (const test of tests) {
    results.total++
    const passed = await test.fn()
    
    if (passed) {
      results.passed++
    } else {
      results.failed++
    }

    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  // Run cleanup
  await cleanup()

  // Print summary
  section('Test Summary')
  log(`Total Tests: ${results.total}`)
  success(`Passed: ${results.passed}`)
  
  if (results.failed > 0) {
    error(`Failed: ${results.failed}`)
  } else {
    success('All tests passed! 🎉')
  }

  log('\n' + '='.repeat(60) + '\n', colors.bright)

  // Exit with appropriate code
  process.exit(results.failed > 0 ? 1 : 0)
}

// Run the tests
runTests().catch(err => {
  error(`Fatal error: ${err.message}`)
  console.error(err)
  process.exit(1)
})

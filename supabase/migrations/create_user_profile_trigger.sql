-- ============================================================================
-- Supabase Database Trigger: Auto-Create User Profile
-- ============================================================================
-- 
-- This SQL script creates a trigger that automatically creates a user profile
-- in the public.users table when a new user signs up via auth.users.
--
-- Execute this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================================

-- ============================================================================
-- Function: handle_new_user()
-- ============================================================================
-- Creates a user profile automatically when auth user is created
-- Handles both email/password and OAuth signups
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_display_name TEXT;
  user_email TEXT;
  is_anonymous BOOLEAN;
BEGIN
  -- Extract user information
  user_email := NEW.email;
  is_anonymous := NEW.is_anonymous;
  
  -- Determine display name
  -- Priority: user_metadata.display_name > email username > 'User'
  IF NEW.raw_user_meta_data->>'display_name' IS NOT NULL THEN
    user_display_name := NEW.raw_user_meta_data->>'display_name';
  ELSIF user_email IS NOT NULL THEN
    user_display_name := split_part(user_email, '@', 1);
  ELSE
    user_display_name := 'User';
  END IF;

  -- Insert user profile
  INSERT INTO public.users (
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
    NEW.id,
    COALESCE(user_email, ''),
    user_display_name,
    COALESCE(is_anonymous, false),
    false, -- Default: not premium
    0,     -- Initial message count
    0,     -- Initial daily count
    0,     -- Initial daily pro count
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING; -- Prevent duplicate errors

  -- Create default user preferences
  INSERT INTO public.user_preferences (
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
    NEW.id,
    'default',
    true,
    true,
    true,
    false, -- Default: single model
    '{}',  -- No hidden models
    NOW(),
    NOW()
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- ============================================================================
-- Trigger: on_auth_user_created
-- ============================================================================
-- Fires AFTER INSERT on auth.users table
-- Automatically creates user profile for new signups
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- Function: handle_user_delete()
-- ============================================================================
-- Cleanup user data when auth user is deleted
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_user_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Delete user profile (cascade will handle related data)
  DELETE FROM public.users WHERE id = OLD.id;
  
  RETURN OLD;
END;
$$;

-- ============================================================================
-- Trigger: on_auth_user_deleted
-- ============================================================================
-- Fires AFTER DELETE on auth.users table
-- Cleanup user profile when account is deleted
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_deleted ON auth.users;

CREATE TRIGGER on_auth_user_deleted
  AFTER DELETE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_user_delete();

-- ============================================================================
-- Verification Queries
-- ============================================================================
-- Run these queries to verify triggers are working
-- ============================================================================

-- Check if triggers exist
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement,
  action_timing
FROM information_schema.triggers
WHERE trigger_schema = 'auth'
  AND event_object_table = 'users'
ORDER BY trigger_name;

-- Check if functions exist
SELECT 
  proname as function_name,
  pg_get_function_identity_arguments(oid) as arguments,
  prosecdef as security_definer
FROM pg_proc
WHERE proname IN ('handle_new_user', 'handle_user_delete')
  AND pronamespace = 'public'::regnamespace;

-- ============================================================================
-- Test the Trigger
-- ============================================================================
-- These are example queries to test the trigger manually
-- DO NOT run these in production - they modify auth.users directly
-- ============================================================================

/*
-- Test 1: Create test user via Supabase Auth API (RECOMMENDED)
-- Use Supabase Dashboard → Authentication → Users → Add User
-- Or sign up via the app: http://localhost:3001/auth

-- Test 2: Verify trigger created user profile
SELECT 
  u.id,
  u.email,
  u.display_name,
  u.anonymous,
  u.premium,
  u.created_at,
  p.layout,
  p.multi_model_enabled
FROM public.users u
LEFT JOIN public.user_preferences p ON u.id = p.user_id
WHERE u.email = 'test@example.com'; -- Replace with test email

-- Test 3: Check for orphaned auth users (users without profiles)
SELECT 
  au.id,
  au.email,
  au.created_at
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL
  AND au.email IS NOT NULL; -- Exclude anonymous users

-- Test 4: Manually create profile for orphaned user
-- Only use if trigger failed for some reason
INSERT INTO public.users (id, email, display_name, anonymous, premium)
SELECT 
  au.id,
  au.email,
  COALESCE(au.raw_user_meta_data->>'display_name', split_part(au.email, '@', 1)),
  false,
  false
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL
  AND au.email = 'orphaned@example.com'; -- Replace with actual email
*/

-- ============================================================================
-- Rollback Script (if needed)
-- ============================================================================
-- Run this to remove the triggers and functions
-- ============================================================================

/*
-- Remove triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_deleted ON auth.users;

-- Remove functions
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS public.handle_user_delete();
*

-- ============================================================================
-- Migration Complete
-- ============================================================================
-- Next steps:
-- 1. Execute this SQL in Supabase SQL Editor
-- 2. Test by creating a new user via /auth signup
-- 3. Verify user profile was created automatically
-- 4. Check user_preferences was also created
-- ============================================================================

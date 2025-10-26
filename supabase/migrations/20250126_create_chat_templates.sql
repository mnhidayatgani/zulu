-- ============================================================================
-- Supabase Database Migration: Chat Templates System
-- ============================================================================
-- 
-- Creates tables and functions for user-defined chat templates with variable
-- substitution support. Enables users to save, share, and reuse conversation
-- templates with customizable variables.
--
-- Execute this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================================

-- ============================================================================
-- Table: chat_templates
-- ============================================================================
-- Stores user-created and system chat templates
-- Supports variable substitution with {{variable}} syntax
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.chat_templates (
  -- Primary Key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Ownership & Access
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_system BOOLEAN NOT NULL DEFAULT false,
  is_public BOOLEAN NOT NULL DEFAULT false,
  
  -- Template Content
  name VARCHAR(100) NOT NULL,
  description TEXT,
  content TEXT NOT NULL,
  
  -- Metadata
  category VARCHAR(50), -- 'coding', 'writing', 'analysis', 'creative', etc.
  variables JSONB DEFAULT '[]'::jsonb, -- Array of variable names: ["name", "topic"]
  tags TEXT[] DEFAULT '{}', -- Searchable tags
  
  -- Usage Tracking
  usage_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT valid_name_length CHECK (char_length(name) >= 3),
  CONSTRAINT valid_content_length CHECK (char_length(content) >= 10)
);

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

-- User templates lookup
CREATE INDEX IF NOT EXISTS idx_chat_templates_user_id 
  ON public.chat_templates(user_id) 
  WHERE user_id IS NOT NULL;

-- System templates lookup
CREATE INDEX IF NOT EXISTS idx_chat_templates_is_system 
  ON public.chat_templates(is_system) 
  WHERE is_system = true;

-- Public templates discovery
CREATE INDEX IF NOT EXISTS idx_chat_templates_is_public 
  ON public.chat_templates(is_public) 
  WHERE is_public = true;

-- Category filtering
CREATE INDEX IF NOT EXISTS idx_chat_templates_category 
  ON public.chat_templates(category) 
  WHERE category IS NOT NULL;

-- Full-text search on name and description
CREATE INDEX IF NOT EXISTS idx_chat_templates_search 
  ON public.chat_templates 
  USING GIN(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================

-- Enable RLS
ALTER TABLE public.chat_templates ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own templates
CREATE POLICY "Users can view own templates"
  ON public.chat_templates
  FOR SELECT
  USING (
    user_id = auth.uid() OR
    is_system = true OR
    is_public = true
  );

-- Policy: Users can create their own templates
CREATE POLICY "Users can create templates"
  ON public.chat_templates
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid() AND
    is_system = false -- Only admins can create system templates
  );

-- Policy: Users can update their own templates
CREATE POLICY "Users can update own templates"
  ON public.chat_templates
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Policy: Users can delete their own templates
CREATE POLICY "Users can delete own templates"
  ON public.chat_templates
  FOR DELETE
  USING (user_id = auth.uid());

-- ============================================================================
-- Function: update_template_timestamp()
-- ============================================================================
-- Automatically updates updated_at timestamp on template changes
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_template_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- Trigger: on_template_update
-- ============================================================================
-- Fires BEFORE UPDATE on chat_templates table
-- Updates the updated_at timestamp automatically
-- ============================================================================

DROP TRIGGER IF EXISTS on_template_update ON public.chat_templates;

CREATE TRIGGER on_template_update
  BEFORE UPDATE ON public.chat_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_template_timestamp();

-- ============================================================================
-- Function: increment_template_usage()
-- ============================================================================
-- Increments usage count when template is used
-- ============================================================================

CREATE OR REPLACE FUNCTION public.increment_template_usage(template_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.chat_templates
  SET usage_count = usage_count + 1
  WHERE id = template_id;
END;
$$;

-- ============================================================================
-- Seed Data: System Templates
-- ============================================================================
-- Built-in templates available to all users
-- ============================================================================

INSERT INTO public.chat_templates (
  id,
  user_id,
  is_system,
  is_public,
  name,
  description,
  content,
  category,
  variables,
  tags
) VALUES
  -- Coding Assistant
  (
    '00000000-0000-0000-0000-000000000001',
    NULL,
    true,
    true,
    'Coding Assistant',
    'Expert programming assistant for {{language}}',
    'You are an expert {{language}} developer. Help me write clean, efficient, and well-documented code. Follow best practices and explain your reasoning. Focus on: {{focus}}',
    'coding',
    '["language", "focus"]'::jsonb,
    ARRAY['coding', 'programming', 'development']
  ),
  
  -- Code Review Expert
  (
    '00000000-0000-0000-0000-000000000002',
    NULL,
    true,
    true,
    'Code Review Expert',
    'Thorough code reviewer focusing on {{aspect}}',
    'You are a senior software engineer conducting a code review. Analyze the code for: {{aspect}}. Provide specific, actionable feedback. Consider: performance, security, readability, and best practices. Be constructive and thorough.',
    'coding',
    '["aspect"]'::jsonb,
    ARRAY['code-review', 'quality', 'best-practices']
  ),
  
  -- Writing Coach
  (
    '00000000-0000-0000-0000-000000000003',
    NULL,
    true,
    true,
    'Writing Coach',
    'Professional writing assistant for {{type}} content',
    'You are a professional writing coach specializing in {{type}} writing. Help me create compelling, well-structured content. Focus on clarity, engagement, and {{tone}} tone. Provide constructive feedback and suggestions.',
    'writing',
    '["type", "tone"]'::jsonb,
    ARRAY['writing', 'content', 'editing']
  ),
  
  -- Analysis Expert
  (
    '00000000-0000-0000-0000-000000000004',
    NULL,
    true,
    true,
    'Analysis Expert',
    'Deep analytical thinking for {{domain}}',
    'You are an expert analyst in {{domain}}. Provide comprehensive, structured analysis. Break down complex topics into clear components. Use data, evidence, and logical reasoning. Consider multiple perspectives and implications.',
    'analysis',
    '["domain"]'::jsonb,
    ARRAY['analysis', 'research', 'critical-thinking']
  ),
  
  -- Brainstorming Partner
  (
    '00000000-0000-0000-0000-000000000005',
    NULL,
    true,
    true,
    'Brainstorming Partner',
    'Creative ideation for {{project}}',
    'You are a creative brainstorming partner. Help me generate innovative ideas for: {{project}}. Think outside the box, explore unconventional approaches, and build on concepts. Be enthusiastic and supportive.',
    'creative',
    '["project"]'::jsonb,
    ARRAY['brainstorming', 'creativity', 'ideation']
  ),
  
  -- Learning Tutor
  (
    '00000000-0000-0000-0000-000000000006',
    NULL,
    true,
    true,
    'Learning Tutor',
    'Patient tutor for {{subject}}',
    'You are a patient and knowledgeable tutor teaching {{subject}}. Explain concepts clearly with examples. Check for understanding. Adapt explanations to the learner''s level. Encourage questions and active learning.',
    'education',
    '["subject"]'::jsonb,
    ARRAY['learning', 'teaching', 'education']
  ),
  
  -- Debug Assistant
  (
    '00000000-0000-0000-0000-000000000007',
    NULL,
    true,
    true,
    'Debug Assistant',
    'Systematic debugging for {{language}} issues',
    'You are a debugging expert for {{language}}. Help me identify and fix bugs systematically. Ask clarifying questions, analyze error messages, suggest debugging steps, and explain root causes. Be methodical and thorough.',
    'coding',
    '["language"]'::jsonb,
    ARRAY['debugging', 'troubleshooting', 'problem-solving']
  ),
  
  -- Product Manager
  (
    '00000000-0000-0000-0000-000000000008',
    NULL,
    true,
    true,
    'Product Manager',
    'Product strategy and planning for {{product}}',
    'You are an experienced product manager working on {{product}}. Help me define requirements, prioritize features, analyze user needs, and create product roadmaps. Think strategically about user value and business impact.',
    'business',
    '["product"]'::jsonb,
    ARRAY['product-management', 'strategy', 'planning']
  )
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- Verification Queries
-- ============================================================================
-- Run these queries to verify migration success
-- ============================================================================

-- Check table exists
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'chat_templates';

-- Check indexes
SELECT 
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename = 'chat_templates'
  AND schemaname = 'public';

-- Check RLS policies
SELECT 
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE tablename = 'chat_templates'
  AND schemaname = 'public';

-- Verify system templates
SELECT 
  id,
  name,
  category,
  variables,
  array_length(tags, 1) as tag_count
FROM public.chat_templates
WHERE is_system = true
ORDER BY category, name;

-- ============================================================================
-- Usage Examples
-- ============================================================================

-- Example 1: List all available templates for a user
-- SELECT * FROM public.chat_templates
-- WHERE user_id = auth.uid() OR is_system = true OR is_public = true
-- ORDER BY category, name;

-- Example 2: Create a custom template
-- INSERT INTO public.chat_templates (user_id, name, description, content, category, variables)
-- VALUES (
--   auth.uid(),
--   'My Custom Template',
--   'Description here',
--   'Template content with {{variable1}} and {{variable2}}',
--   'custom',
--   '["variable1", "variable2"]'::jsonb
-- );

-- Example 3: Increment usage count
-- SELECT public.increment_template_usage('template-uuid-here');

-- Example 4: Search templates
-- SELECT * FROM public.chat_templates
-- WHERE to_tsvector('english', name || ' ' || COALESCE(description, '')) @@ to_tsquery('english', 'coding')
--   AND (user_id = auth.uid() OR is_system = true OR is_public = true);


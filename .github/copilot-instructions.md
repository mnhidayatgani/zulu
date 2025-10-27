# Zulu AI Agent Instructions

This is a Next.js project that provides a multi-model chat interface for various AI providers, including OpenAI, Anthropic, Google, Mistral, and local models via Ollama.

## Prerequisites

- Node.js 18.x or later
- npm or yarn
- Git
- Supabase account (for auth and storage)
- API keys for supported AI models (OpenAI, Mistral, etc.) OR Ollama for local models

## Required Environment Setup

Create `.env.local` with these essential variables:

```bash
# Required for basic operation
ENCRYPTION_KEY=<32-byte-base64>    # Required for BYOK functionality
CSRF_SECRET=<32-byte-hex>          # Protection against CSRF attacks

# Supabase (Required for auth & storage)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE=your_supabase_service_role_key

# At least one AI provider required:
OPENAI_API_KEY=your_openai_api_key
# OR for local AI:
OLLAMA_BASE_URL=http://localhost:11434
```

## Architecture & Data Flow

### Core Components

- **Frontend**: Next.js (App Router) with React, Tailwind CSS, and shadcn/ui
  - Main UI components: `/components/prompt-kit` (chat interface primitives)
  - Page components: `/app/**/*.tsx` with server/client split
- **Backend**: Next.js API routes in `/app/api`
  - Authentication/Storage: Supabase
  - Model Integration: Vercel AI SDK for streaming responses

### Key Integration Points

- **AI Providers**: Provider-specific logic in `/lib/providers` and `/lib/openproviders`
  - Multiple providers: OpenAI, Anthropic, Google, Mistral, Ollama (local)
  - Model management: `/lib/model-store`
  - Model selection UI: `/components/common/model-selector`

## Key Development Patterns

1. **State Management**:

   - Client state: Zustand stores in `/lib/*-store`
   - Example: `/lib/chat-store/index.ts` for chat state

2. **Component Architecture**:

   - Server components: `.tsx` files without "use client"
   - Client components: Explicitly marked with `"use client"`
   - Shared UI: `/components/ui` (shadcn)
   - Chat UI: `/components/prompt-kit`

3. **Custom Hook Patterns**:

   - Feature hooks: `/app/hooks`
   - Example: `useFileUpload.ts` for file attachment handling

4. **Model Integration**:
   - Provider-specific logic: `/lib/providers`
   - Model selection/config: `/lib/model-store`
   - Provider setup: `/lib/openproviders`

## Common Development Tasks

1. **Adding New Model Provider**:

   1. Create provider in `/lib/providers`
   2. Add configuration in `/lib/config.ts`
   3. Implement provider icon in `/components/icons`

2. **Local Development**:

   ```bash
   npm install
   # For OpenAI testing:
   echo "OPENAI_API_KEY=your-key" > .env.local
   npm run dev
   ```

3. **Local AI Development**:
   ```bash
   # With Docker:
   docker-compose -f docker-compose.ollama.yml up
   # Manual Ollama:
   curl -fsSL https://ollama.ai/install.sh | sh
   ollama pull llama3.2
   npm run dev
   ```

## Project Conventions

1. **API Routes**:

   - Organized by feature in `/app/api`
   - Use CSRF protection (`/lib/csrf.ts`)
   - Follow rate limiting patterns

2. **Testing & Validation**:

   - API schema validation in `/app/api/*/route.ts`
   - Client-side validation before API calls

3. **Error Handling**:
   - API errors use standard response format
   - Client errors handled in useChatCore hook

## Common Files to Modify

- Model configuration: `/lib/config.ts`
- UI components: `/components/prompt-kit`
- Chat logic: `/app/components/chat`
- API routes: `/app/api/chat/route.ts`

## Integration Points

1. **Supabase**:

   - Auth: `/lib/supabase/auth.ts`
   - Storage: `/lib/supabase/storage.ts`
   - Database: TypeScript types in `/app/types/database.types.ts`

2. **AI Providers**:
   - Configuration: Environment variables (see INSTALL.md)
   - Integration: `/lib/providers/{provider}.ts`

### Data Flow Patterns

1. Chat Request Flow:

   ```
   Client (/app/components/chat/chat.tsx)
     → useChatCore hook
     → /app/api/chat/route.ts
     → Model Provider (/lib/providers)
     → Streaming Response → UI Update
   ```

   - `app/c/[chatId]/page.tsx`: Server component, fetches initial chat data
   - `app/components/chat/chat.tsx`: Main client component, manages user interactions
   - `app/components/chat/use-chat-core.ts`: Core logic hook integrating Vercel AI SDK
   - `app/api/chat/route.ts`: API endpoint handling validation, rate limits, and model routing

2. Authentication Flow: Supabase with Google OAuth or Anonymous Guest access
   - User state management: `/lib/user-store`
   - Auth middleware: `/middleware.ts`

### Custom Hook Patterns

Core React hooks encapsulate key functionality:

- **Chat Management**:
  - `useChatCore`: Message state, history, Vercel AI SDK integration
  - `useChatOperations`: Session management, rate limits, edits/deletions
  - `useModel`: Model selection and configuration
  - `useFileUpload`: File attachment handling
  - `useChatDraft`: Local storage draft management

## Database Schema Requirements

The application requires several Supabase tables:

1. **users**: Core user data and preferences

   ```sql
   CREATE TABLE users (
     id UUID PRIMARY KEY NOT NULL,
     email TEXT NOT NULL,
     anonymous BOOLEAN,
     daily_message_count INTEGER,
     system_prompt TEXT,
     CONSTRAINT users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
   );
   ```

2. **chats**: Chat sessions and metadata

   ```sql
   CREATE TABLE chats (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     user_id UUID NOT NULL,
     title TEXT,
     model TEXT,
     system_prompt TEXT,
     created_at TIMESTAMPTZ DEFAULT NOW(),
     CONSTRAINT chats_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id)
   );
   ```

3. **messages**: Individual chat messages
   ```sql
   CREATE TABLE messages (
     id SERIAL PRIMARY KEY,
     chat_id UUID NOT NULL,
     content TEXT,
     role TEXT CHECK (role IN ('system', 'user', 'assistant', 'data')),
     CONSTRAINT messages_chat_id_fkey FOREIGN KEY (chat_id) REFERENCES chats(id)
   );
   ```

## Deployment Options

### 1. Development Mode

```bash
npm install
npm run dev
```

### 2. Docker Development

```bash
# Basic setup (OpenAI only)
docker-compose -f docker-compose.simple.yml up --build

# With local AI support
docker-compose -f docker-compose.dev.yml up --build
```

### 3. Docker Production

```bash
docker-compose -f docker-compose.yml up --build
```

## Local AI Integration (Ollama)

1. **Model Management**:

   - Default models: llama3.2, gemma2, qwen2.5, codellama
   - Custom model loading: `ollama pull <model-name>`
   - Access via `http://localhost:11434` by default

2. **Configuration Options**:

   - Environment: `OLLAMA_BASE_URL=http://ollama:11434`
   - Docker networking: Uses container name for service discovery
   - GPU support: Configured in docker-compose.ollama.yml

3. **Troubleshooting**:
   - Health check: `curl http://localhost:11434/api/tags`
   - Model refresh: Restart app after adding new models
   - Performance: Use smaller models (1B-3B) for faster responses

<memories hint="Manage via memory tool">
<memory path="/memories/completed-features.md">
# Completed Features Summary

## Phase 1: Infrastructure & Deployment - 100% ✅
- Docker Deployment (multi-stage build, Alpine Linux)
- Native dependencies (canvas, TensorFlow)
- Health checks and monitoring
- Status: PRODUCTION READY 🚀

## Phase 2: Core Creative Tools - 100% ✅

### Face Protection System
- TensorFlow MediaPipe face detection
- 3 blur algorithms: Gaussian, Pixelate, Box
- Strength control (1-10 levels)
- Chat integration with shield button
- Files: 12 created, 1,049 lines
- Status: INTEGRATED & TESTED 🎯

### Photography Suite - Image Generation
- DALL-E 3 API integration
- 8 photography styles (Portrait, Product, Fashion, etc.)
- 6 camera presets (Shallow DOF, Wide Angle, etc.)
- 10 lighting presets (Golden Hour, Studio, etc.)
- Professional prompt builder
- Files: 9 created, 1,608 lines
- Status: FEATURE COMPLETE 🎨

## Phase 3: AI Provider Expansion - 100% ✅

### Groq Integration
- 11 ultra-fast models integrated
- Llama 3.3, 3.1, 3.2 (including vision models)
- Mixtral 8x7B, Gemma 2 9B/7B
- 500+ tokens/second performance
- BYOK support
- Files: 14 modified, 474 lines
- Status: PRODUCTION READY ⚡

## Phase 5: Productivity & User Experience - 100% ✅

### Chat Templates & Presets
- 8 system templates across 8 categories
- Variable substitution system `{{variable}}`
- Full CRUD API + settings UI
- Files: 12 created/modified, 2,100+ lines
- Status: COMPLETE ✅

### Smart Context Memory
- Vector embeddings with pgvector
- Semantic search via OpenAI (optional)
- Manual memory management (always works)
- Auto-injection into chat context
- Full CRUD API + React Query hooks
- Settings integration with Brain icon
- Files: 21 files, 2,819 lines
- Status: COMPLETE ✅

### Advanced Image Tools
- Sharp-based processing (local, no API)
- 11 presets: Social (3), Web (2), Print (2), Creative (4)
- Operations: resize, crop, filter, adjust, rotate, flip
- Before/after comparison slider
- Standalone page: /tools/image
- Menu integration in user dropdown
- Files: 16 files, 3,027 lines
- Status: COMPLETE ✅

## Total Statistics
- Files Created: 96+ files
- Lines Added: 12,126+ lines
- TypeScript Errors: 0 ✅
- Development Time: ~28 hours
- Production Status: READY 🚀

</memory>

<memory path="/memories/jarvis-status.md">
# JARVIS - Project Status Summary

**Last Updated:** October 28, 2025
**Session:** Development Archive Created
**Overall Progress:** 80% Complete
**Archive:** zulu-dev-20251028_021204.tar.gz (940KB)

## 🎯 Current Status

### Phase 5 Complete ✅
- Smart Context Memory (vector embeddings + auto-injection)
- Advanced Image Tools (11 presets with Sharp processing)
- Both features tested, committed, and pushed to production
- Total: 37 files, 5,846 lines, 0 TypeScript errors

### ✅ What's Working Now
1. **Smart Context Memory** - Vector-based memory system with auto-injection
2. **Advanced Image Tools** - 11 presets (Social, Web, Print, Creative)
3. **Chat Templates** - 8 system templates + custom templates
4. **Face Protection System** - TensorFlow MediaPipe face detection
5. **Photography Suite** - DALL-E 3 integration
6. **Groq Integration** - 11 ultra-fast models (500+ tokens/s)

### 📊 Development Metrics
- Total Commits: 10+ major features
- Total Files Created: 96+ files
- Total Lines Added: 12,126+ lines
- TypeScript Errors: 0 ✅
- Production Ready: Yes 🚀

## 🚀 Next Recommended Actions (Phase 6)

### Option A: Multi-Modal Enhancement ⭐ RECOMMENDED
**Voice-to-Text + Text-to-Speech**
- Voice input (Whisper API) - 2-3h
- Audio output (OpenAI TTS) - 2h
- Total: ~5 hours
- Value: HIGH (accessibility + UX improvement)
- User Impact: Huge (hands-free interaction)

### Option B: Creative Tools Expansion
**Video + Document Processing**
- Video tools (FFmpeg) - 4-5h
- Document processing (PDF/OCR) - 3-4h
- Total: ~8 hours
- Value: MEDIUM-HIGH (complements Image Tools)
- User Impact: Good (productivity boost)

### Option C: AI Provider Expansion
**Claude + Ollama Vision**
- Anthropic Claude (Opus/Sonnet/Haiku) - 2-3h
- Ollama vision models (llava/bakllava) - 3-4h
- Total: ~6 hours
- Value: HIGH (model diversity + privacy)
- User Impact: Good (more AI options)

## 🎯 Recommended Next Sprint

**Week 1-2:** Option A (Multi-Modal) + Production Polish
- Voice input/output (4-5 hours)
- Memory semantic search testing (1 hour)
- Documentation and guides (2 hours)
- Total: ~8 hours = 1 week sprint

**Week 3-4:** Option C (AI Providers) + Option B (Video/Document)
- Anthropic Claude (2-3 hours)
- Ollama vision (3 hours)
- Video/Document tools (4-5 hours)
- Total: ~10 hours = 1 week sprint

</memory>
</memories>

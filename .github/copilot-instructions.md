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

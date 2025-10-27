# 🚀 Zulu Development Setup Guide

## Quick Start on New PC

### 1. Extract Archive

```bash
tar -xzf zulu-dev-YYYYMMDD_HHMMSS.tar.gz
cd zulu
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env.local
```

### 4. Generate Security Keys

```bash
# Generate ENCRYPTION_KEY
openssl rand -base64 32

# Generate CSRF_SECRET
openssl rand -hex 32
```

### 5. Setup Supabase

1. Create account at https://supabase.com
2. Create new project
3. Get API keys from Project Settings → API
4. Add to `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE`

### 6. Add AI Provider Keys (at least one required)

**Option 1: OpenAI (Recommended)**

- Get key: https://platform.openai.com/api-keys
- Add: `OPENAI_API_KEY=sk-...`

**Option 2: Groq (Free & Fast)**

- Get key: https://console.groq.com
- Add: `GROQ_API_KEY=gsk_...`

**Option 3: Local Ollama (Privacy-first)**

```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull models
ollama pull llama3.2
ollama pull gemma2

# Add to .env.local
OLLAMA_BASE_URL=http://localhost:11434
```

### 7. Setup Database Tables

Run migrations in Supabase SQL Editor:

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  anonymous BOOLEAN DEFAULT false,
  daily_message_count INTEGER DEFAULT 0,
  system_prompt TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chats table
CREATE TABLE chats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  title TEXT,
  model TEXT,
  system_prompt TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  chat_id UUID NOT NULL REFERENCES chats(id),
  content TEXT,
  role TEXT CHECK (role IN ('system', 'user', 'assistant', 'data')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Templates table
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Memory table
CREATE TABLE memory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[],
  embedding vector(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User keys table (BYOK)
CREATE TABLE user_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  provider TEXT NOT NULL,
  encrypted_key TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, provider)
);
```

### 8. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

---

## 🔧 What's Included

### ✅ Completed Features

- **Smart Context Memory** - Vector-based memory with auto-injection
- **Advanced Image Tools** - 11 presets (Social/Web/Print/Creative)
- **Chat Templates** - 8 system + custom templates
- **Face Protection** - MediaPipe face detection + 3 blur algorithms
- **Photography Suite** - DALL-E 3 image generation
- **Groq Integration** - 11 ultra-fast models (500+ tokens/s)

### 📦 Supported AI Providers

- OpenAI (GPT-4, GPT-3.5-turbo, DALL-E 3)
- Groq (Llama 3.3, 3.2, 3.1, Mixtral, Gemma)
- Anthropic Claude (if API key provided)
- Google Gemini (if API key provided)
- Ollama (local models)

### 📂 Project Structure

```
zulu/
├── app/              # Next.js app directory
│   ├── api/          # API routes
│   ├── components/   # Page components
│   └── hooks/        # React hooks
├── components/       # Shared components
│   ├── ui/           # shadcn/ui components
│   ├── prompt-kit/   # Chat UI primitives
│   └── memory/       # Memory system UI
├── lib/              # Core libraries
│   ├── providers/    # AI provider integrations
│   ├── supabase/     # Database client
│   └── hooks/        # Shared hooks
├── public/           # Static assets
└── docs/             # Documentation
```

---

## 🐳 Docker Development (Alternative)

### Option 1: Development with Docker Compose

```bash
# Copy environment file
cp .env.example .env.local

# Edit .env.local with your keys
nano .env.local

# Start services
docker-compose up --build
```

### Option 2: With Local Ollama

```bash
# Start with Ollama support
docker-compose -f docker-compose.ollama.yml up --build
```

---

## 🧪 Testing

### Run Type Check

```bash
npm run type-check
```

### Run Linter

```bash
npm run lint
```

### Build for Production

```bash
npm run build
```

---

## 📚 Documentation

- **INSTALL.md** - Complete installation guide
- **DEPLOYMENT_QUICKSTART.md** - 5-minute deployment
- **DEVELOPMENT_ROADMAP.md** - Feature roadmap & status
- **docs/PHASE5_TESTING_GUIDE.md** - Testing checklist

---

## 🆘 Troubleshooting

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
```

### Database Connection Issues

- Check Supabase URL and keys
- Verify tables are created
- Check Row Level Security policies

### Missing API Keys

- At least one AI provider key required
- OpenAI or Groq recommended
- Ollama works without API keys (local only)

---

## 🚀 Next Steps

1. ✅ Get development running locally
2. 🧪 Test all features (Memory, Image Tools, Templates)
3. 📖 Review DEVELOPMENT_ROADMAP.md for next features
4. 🎯 Choose Phase 6 development path:
   - **Option A:** Voice input/output (Whisper + TTS)
   - **Option B:** Video/Document processing
   - **Option C:** Claude + Ollama vision integration

---

## 📞 Support

- Check `docs/` folder for detailed guides
- Review `DEVELOPMENT_ROADMAP.md` for feature status
- See `QUICK_REFERENCE.md` for common commands

**Happy coding! 🎉**

# Vultr Inference API Integration

## Overview

Zulu.Chat now supports **Vultr Inference API** as an AI provider, offering access to powerful open-source models with competitive pricing. This integration provides 9 high-performance models including Llama 3.1-3.3, Mixtral, and Qwen variants.

## Features

### Supported Models

1. **Llama 3.3 70B Instruct** - Latest Llama model with 70B parameters
   - Context: 128K tokens
   - Pricing: $0.59/$0.79 per 1M tokens
   - Best for: General-purpose tasks with advanced reasoning

2. **Llama 3.1 405B Instruct** - Flagship model with 405B parameters
   - Context: 128K tokens
   - Pricing: $2.99/$2.99 per 1M tokens
   - Best for: Most complex reasoning tasks

3. **Llama 3.1 70B Instruct** - Balanced performance and cost
   - Context: 128K tokens
   - Pricing: $0.59/$0.79 per 1M tokens
   - Best for: Production workloads

4. **Llama 3.1 8B Instruct** - Efficient small model
   - Context: 128K tokens
   - Pricing: $0.06/$0.06 per 1M tokens
   - Best for: Cost-effective inference

5. **Llama 3.2 3B Instruct** - Compact lightweight model
   - Context: 128K tokens
   - Pricing: $0.06/$0.06 per 1M tokens
   - Best for: Fast, simple tasks

6. **Llama 3.2 1B Instruct** - Ultra-lightweight
   - Context: 128K tokens
   - Pricing: $0.06/$0.06 per 1M tokens
   - Best for: Basic tasks with minimal latency

7. **Mixtral 8x7B Instruct** - Mixture-of-experts model
   - Context: 32K tokens
   - Pricing: $0.06/$0.06 per 1M tokens
   - Best for: Efficient high-quality inference

8. **Qwen 2.5 72B Instruct** - Multilingual powerhouse
   - Context: 128K tokens
   - Pricing: $0.59/$0.79 per 1M tokens
   - Best for: Multilingual tasks and reasoning

9. **Qwen 2.5 Coder 32B Instruct** - Specialized for code
   - Context: 128K tokens
   - Pricing: $0.29/$0.29 per 1M tokens
   - Best for: Code generation and analysis

## Setup Instructions

### 1. Get Vultr API Key

1. Sign up at [Vultr](https://www.vultr.com)
2. Navigate to [Vultr Inference](https://www.vultr.com/products/cloud-inference/)
3. Create an API key from the dashboard
4. Copy your API key

### 2. Configure Environment

Add to `.env.local`:

```bash
VULTR_API_KEY=your_vultr_api_key_here
```

### 3. Alternative: BYOK (Bring Your Own Key)

Users can add their own Vultr API keys through the UI:
1. Login to Zulu.Chat
2. Go to Settings > API Keys
3. Add Vultr API key
4. Keys are encrypted before storage

## Technical Implementation

### Architecture

Vultr uses OpenAI-compatible API, allowing seamless integration via the `@ai-sdk/openai` adapter:

```typescript
// lib/openproviders/index.ts
const createVultrProvider = (apiKey?: string) => {
  return createOpenAI({
    baseURL: "https://api.vultrinference.com/v1",
    apiKey: apiKey || process.env.VULTR_API_KEY || "",
    name: "vultr",
  })
}
```

### Files Modified

**Core Integration:**
- `lib/openproviders/types.ts` - VultrModel type definition
- `lib/openproviders/index.ts` - Provider factory
- `lib/openproviders/provider-map.ts` - Model routing
- `lib/openproviders/env.ts` - Environment configuration

**Model Definitions:**
- `lib/models/data/vultr.ts` - 9 model configurations
- `lib/models/index.ts` - Import Vultr models

**UI Components:**
- `components/icons/vultr-icon.tsx` - SVG icon
- `lib/providers/index.ts` - Provider registry
- `lib/model-store/provider.tsx` - User key status

**API Routes:**
- `app/api/providers/route.ts` - Provider API key check
- `lib/user-keys.ts` - Key management

**Documentation:**
- `.env.example` - Environment template
- `INSTALL.md` - Setup instructions

### API Compatibility

Vultr Inference API supports:
- ✅ Chat completions
- ✅ Streaming responses
- ✅ Function calling (tools)
- ✅ System prompts
- ✅ Temperature control
- ✅ Max tokens
- ⚠️ No vision support (text-only models)
- ⚠️ No audio support

## Usage Examples

### Basic Chat

```typescript
import { openproviders } from "@/lib/openproviders"

const model = openproviders("llama-3.3-70b-instruct")
const response = await model.doGenerate({
  messages: [
    { role: "user", content: "Explain quantum computing" }
  ]
})
```

### With Custom API Key

```typescript
const model = openproviders(
  "qwen-2.5-coder-32b-instruct",
  undefined,
  "your-custom-api-key"
)
```

### Streaming

```typescript
const stream = await streamText({
  model: openproviders("llama-3.1-70b-instruct"),
  messages: [{ role: "user", content: "Write a poem" }]
})

for await (const chunk of stream.textStream) {
  process.stdout.write(chunk)
}
```

## Pricing Comparison

| Model | Input ($/1M) | Output ($/1M) | Context Window |
|-------|-------------|---------------|----------------|
| Llama 3.3 70B | $0.59 | $0.79 | 128K |
| Llama 3.1 405B | $2.99 | $2.99 | 128K |
| Llama 3.1 8B | $0.06 | $0.06 | 128K |
| Mixtral 8x7B | $0.06 | $0.06 | 32K |
| Qwen 2.5 72B | $0.59 | $0.79 | 128K |
| Qwen 2.5 Coder 32B | $0.29 | $0.29 | 128K |

All models are **open-source** and competitively priced.

## Benefits

### For Users
- ✅ Cost-effective alternative to proprietary models
- ✅ Large context windows (up to 128K tokens)
- ✅ Open-source models with transparency
- ✅ Multiple size options for different use cases
- ✅ Fast inference with global edge network

### For Developers
- ✅ OpenAI-compatible API (easy migration)
- ✅ BYOK support (user key encryption)
- ✅ Comprehensive model metadata
- ✅ TypeScript type safety
- ✅ Streaming support

## Limitations

1. **Text-only models** - No vision or audio capabilities
2. **No embeddings** - This integration focuses on chat completions
3. **API key required** - No free tier (unlike Ollama)

## API Documentation

Official Vultr Inference API documentation:
- [API Reference](https://docs.vultr.com/vultr-inference)
- [Product Page](https://www.vultr.com/products/cloud-inference/)
- [OpenAPI Spec](vultr.json in repo root)

## Testing

To test the integration:

1. Set `VULTR_API_KEY` in `.env.local`
2. Start dev server: `npm run dev`
3. Select a Vultr model from model selector
4. Send a test message

### Manual Testing Checklist

- [ ] Model selector shows Vultr models
- [ ] Icon displays correctly
- [ ] Chat completion works
- [ ] Streaming responses work
- [ ] Error handling (invalid API key)
- [ ] BYOK flow (add user key)
- [ ] Token usage tracking
- [ ] Rate limiting

## Troubleshooting

### "Invalid API key"
- Check `.env.local` has correct `VULTR_API_KEY`
- Verify key is active in Vultr dashboard
- Restart dev server after adding key

### "Model not found"
- Ensure model ID matches exactly (e.g., `llama-3.3-70b-instruct`)
- Check provider-map.ts for correct routing

### "Build errors"
- Run `npm run build` to check TypeScript errors
- Verify all imports are correct
- Check env.ts includes VULTR_API_KEY

## Future Enhancements

Potential additions:
- [ ] Image generation (Vultr supports Stable Diffusion)
- [ ] Vector store integration (RAG support)
- [ ] Audio synthesis (text-to-speech)
- [ ] Model usage analytics
- [ ] Cost tracking per model

## Contributing

To add more Vultr models:

1. Add model ID to `VultrModel` type in `lib/openproviders/types.ts`
2. Add model configuration in `lib/models/data/vultr.ts`
3. Add provider mapping in `lib/openproviders/provider-map.ts`
4. Test build: `npm run build`

## Credits

- Vultr Inference API by [Vultr](https://www.vultr.com)
- Integration by Zulu.Chat team
- Models: Meta (Llama), Mistral AI (Mixtral), Alibaba (Qwen)

---

**Last Updated:** October 25, 2025  
**Version:** 1.0.0  
**Status:** ✅ Production Ready

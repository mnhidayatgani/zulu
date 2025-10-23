# 🎯 Zulu.Chat Quick Reference - Transformation Prompt

## Overview

Transform multi-model chat → **zulu.chat**: AI creative suite untuk profesional fotografi, videografi, desain, dan audio.

## 🚨 ATURAN EMAS - FACE PROTECTION

```
⛔ DILARANG:
- Ubah struktur wajah (rahang, hidung, mata, bibir, tulang pipi)
- Face swap / deepfake
- Ubah usia, gender, etnis
- Manipulasi identitas wajah

✅ BOLEH:
- Perbaikan lighting
- Skin smoothing (max 50%, preserve texture)
- Blemish removal (noda sementara)
- Color grading
- Natural beautification
- Grooming enhancement
```

## Capabilities to Implement

### 1. 📸 Photography

- **Generate**: Text-to-image dengan kontrol professional (aperture, ISO, lighting)
- **Enhance**: Color grading, lighting, portrait enhancement (WITH FACE PROTECTION)
- **Edit**: Background removal, object manipulation, weather/time effects

### 2. 🎥 Videography

- **Generate**: Text-to-video, photo animation, motion graphics, cinematic scenes
- **Enhance**: Color grading, stabilization, upscaling, frame interpolation
- **Edit**: Auto scene detection, transitions, B-roll generation, lip-sync (PROTECTED)

### 3. 🎨 Design

- **Graphic**: Logo, branding, typography, color palettes, layouts
- **UI/UX**: Mockups, design systems, responsive design, accessibility

### 4. 🎵 Audio

- **Generate**: Music, TTS, voice cloning (WITH CONSENT), sound effects
- **Enhance**: Noise reduction, EQ, mastering, spatial audio

### 5. 🎬 Animation

- 2D character animation, motion graphics, kinetic typography
- 3D modeling, animation, physics, rendering

### 6. 🖼️ AR/VR

- AR filters (FACE PROTECTED), 360° content, VR experiences

## Tech Stack

### Core Processing

```typescript
// MANDATORY: Face Protection First
FaceProtectionSystem
  ├── TensorFlow.js + MediaPipe (face detection)
  ├── Structure validation (max 2% deviation)
  ├── Real-time monitoring
  └── Violation logging

// Image Processing
Sharp + OpenCV.js + TensorFlow.js

// Video Processing
FFmpeg + Web Codecs API + OpenCV

// Audio Processing
Web Audio API + Tone.js + FFmpeg
```

### AI Providers

- **Images**: Stable Diffusion XL, DALL-E 3, Midjourney
- **Video**: RunwayML Gen-2, D-ID, Pika Labs, SVD
- **Audio**: ElevenLabs, Mubert, Google TTS
- **Design**: Adobe API, Figma API, Canva API

## Implementation Order

### Phase 1: Foundation (CRITICAL)

1. ✅ Implement `FaceProtectionSystem` (MUST BE FIRST)
2. Rename project to zulu.chat
3. Setup file structure
4. Database schema updates

### Phase 2: Photography Suite

1. Image generation engine
2. Image enhancement (with face protection)
3. Safe image processor
4. Photography workspace UI

### Phase 3: Video Suite

1. Video generation engine
2. Video enhancement
3. Safe video processor (face protection for lip-sync)
4. Video workspace UI

### Phase 4: Audio Suite

1. Audio generation (music, TTS, SFX)
2. Audio enhancement
3. Voice cloning (with consent verification)
4. Audio workspace UI

### Phase 5: Design Suite

1. Graphic design tools
2. UI/UX design tools
3. Design workspace UI

## Face Protection Implementation

```typescript
// lib/face-protection/face-protection-system.ts

export class FaceProtectionSystem {
  // ALWAYS run before processing
  async validateOperation(
    original: Buffer,
    modified: Buffer
  ): Promise<ValidationResult>

  // Key methods
  detectFaces()              // MediaPipe + TF.js
  compareStructure()         // Max 2% deviation
  validateEnhancements()     // Check bounds

  // Structural checks
  - Jawline: NO CHANGE
  - Nose: NO CHANGE
  - Eyes: NO CHANGE (brightness OK)
  - Lips: NO CHANGE
  - Cheekbones: NO CHANGE

  // Enhancement limits
  - Skin smoothing: max 50%
  - Texture retention: min 70%
  - Lighting: UNLIMITED (OK)
  - Color: UNLIMITED (OK)
}
```

## Database Updates

```sql
-- Projects for organizing work
CREATE TABLE projects (
  id UUID PRIMARY KEY,
  user_id UUID,
  name TEXT,
  type TEXT, -- 'photography', 'video', 'audio', 'design'
  created_at TIMESTAMPTZ
);

-- Media assets
CREATE TABLE assets (
  id UUID PRIMARY KEY,
  project_id UUID,
  type TEXT,
  original_url TEXT,
  processed_url TEXT,
  metadata JSONB
);

-- Face protection logs (CRITICAL)
CREATE TABLE face_protection_violations (
  id UUID PRIMARY KEY,
  user_id UUID,
  operation TEXT,
  violations JSONB,
  severity TEXT,
  created_at TIMESTAMPTZ
);
```

## Dependencies to Add

```json
{
  "@tensorflow-models/face-detection": "^1.0.3",
  "@tensorflow-models/face-landmarks-detection": "^1.0.6",
  "@tensorflow/tfjs-node": "^4.22.0",
  "sharp": "^0.34.4", // already have
  "canvas": "^3.2.0", // already have
  "ffmpeg-static": "^5.2.0",
  "fluent-ffmpeg": "^2.1.3",
  "tone": "^15.1.3",
  "wavesurfer.js": "^7.8.0",
  "replicate": "^0.32.0"
}
```

## Example Usage

### Safe Image Enhancement

```typescript
const processor = new SafeImageProcessor()

// Automatically validated by face protection
const enhanced = await processor.enhanceImage(original, [
  { type: "lighting_correction", amount: 0.3 },
  { type: "skin_smoothing", amount: 0.4 }, // Within limits
  { type: "color_grading", preset: "warm" },
])

// Will REJECT if face structure changes detected
```

### Photography Workflow

```typescript
// 1. Generate base image
const generated = await photoEngine.generate({
  prompt: "Professional portrait, golden hour, 85mm, f/1.8",
  lighting: { type: "golden-hour", direction: "side" },
  camera: { aperture: "f/1.8", lens: "85mm" },
})

// 2. Enhance (protected)
const enhanced = await processor.enhanceImage(generated, enhancements)

// 3. Face protection validation happens automatically
// Operation rejected if structure changes detected
```

## Testing Requirements

```typescript
// MUST HAVE: Face protection tests
describe("Face Protection", () => {
  it("rejects structure modifications")
  it("allows lighting enhancements")
  it("allows subtle skin smoothing")
  it("rejects excessive smoothing")
  it("preserves facial landmarks")
})
```

## Success Metrics

- ✅ 99.9% face violation detection rate
- ✅ <3s image processing (4K)
- ✅ Real-time video (1080p)
- ✅ Zero unauthorized face modifications
- ✅ 10,000+ projects created
- ✅ 90% user satisfaction

## Quick Start Commands

```bash
# 1. Install dependencies
npm install

# 2. Setup face protection
mkdir -p lib/face-protection
touch lib/face-protection/face-protection-system.ts

# 3. Create feature modules
mkdir -p lib/{photography,videography,audio,design}

# 4. Update branding
sed -i 's/"name": ".*"/"name": "zulu.chat"/' package.json

# 5. Run tests
npm run test

# 6. Type check
npm run type-check

# 7. Start dev
npm run dev
```

## Important Files

```
/workspaces/zulu/
├── DEVELOPMENT_ROADMAP.md  ← Detailed roadmap
├── REBASE_GUIDE.md          ← Complete implementation guide
├── lib/
│   ├── face-protection/     ← IMPLEMENT FIRST (CRITICAL)
│   ├── photography/
│   ├── videography/
│   ├── audio/
│   └── design/
└── app/
    └── components/
        └── workspaces/      ← Feature UIs
```

## Remember

1. **Face protection is NON-NEGOTIABLE**
2. Implement face protection FIRST before any feature
3. Every image/video operation MUST validate
4. Log all violations for audit
5. Quality over speed
6. Ethics over features
7. User safety first

---

**For complete details, see:**

- `DEVELOPMENT_ROADMAP.md` - Full feature specs
- `REBASE_GUIDE.md` - Complete implementation guide

**Status**: Ready for implementation
**Priority**: Face Protection System → Photography → Video → Audio → Design

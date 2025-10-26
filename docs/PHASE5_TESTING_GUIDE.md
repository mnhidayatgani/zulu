# Phase 5 Testing Guide - Smart Memory & Image Tools

## Prerequisites

- ✅ Migration executed successfully
- ✅ TypeScript types regenerated
- ✅ Dev server running (`npm run dev`)
- ✅ Authenticated user account

---

## Part 1: Smart Context Memory Testing

### Test 1.1: Memory Manager UI Access

**Steps:**

1. Navigate to Settings (gear icon)
2. Click on "Memory" tab
3. Verify Memory Manager UI loads

**Expected:**

- ✅ Memory tab visible with Brain icon
- ✅ "Smart Context Memory" header
- ✅ "0 memories stored" message
- ✅ "New Memory" button visible
- ✅ Tabs: All, Conversations, Facts, Preferences, Goals, Insights

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.2: Create Memory (Manual)

**Steps:**

1. Click "New Memory" button
2. Fill in:
   - Content: "User prefers concise technical responses"
   - Type: Preference
   - Importance: 8/10
   - Tags: "ui, communication"
3. Click "Create"

**Expected:**

- ✅ Dialog closes
- ✅ Memory appears in list
- ✅ Purple badge for "Preference"
- ✅ Star icon showing importance 8
- ✅ Tags visible: "ui", "communication"
- ✅ "Used 0 times" counter

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.3: Create Multiple Memories

**Test Data:**

```
Memory 1:
- Content: "Working on Zulu.Chat project - Next.js 14 with Supabase"
- Type: Fact
- Importance: 9
- Tags: "project, tech-stack"

Memory 2:
- Content: "Need to implement Phase 6 photography enhancements"
- Type: Goal
- Importance: 7
- Tags: "roadmap, photography"

Memory 3:
- Content: "User had great insight about vector embeddings efficiency"
- Type: Insight
- Importance: 8
- Tags: "learning, vectors"

Memory 4:
- Content: "Discussed Smart Context Memory architecture on Jan 26"
- Type: Conversation
- Importance: 6
- Tags: "january, architecture"
```

**Expected:**

- ✅ All 4 memories created successfully
- ✅ Tabs show correct counts (All: 5, Facts: 1, Preferences: 1, etc.)
- ✅ Each memory has correct color badge
- ✅ Importance stars visible on high-importance items

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.4: Filter by Type

**Steps:**

1. Click "Facts" tab
2. Verify only fact-type memory visible
3. Click "Preferences" tab
4. Verify only preference-type memory visible

**Expected:**

- ✅ Filtering works correctly
- ✅ Badge counts accurate
- ✅ UI updates smoothly

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.5: Semantic Search

**Steps:**

1. Click "All" tab
2. Enter search query: "What is my tech stack?"
3. Click "Search" button with sparkle icon

**Expected:**

- ✅ "Searching memories..." message appears
- ✅ Results show "Working on Zulu.Chat project" memory
- ✅ "Found X relevant memories" message
- ✅ "Clear" button visible

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.6: Edit Memory

**Steps:**

1. Hover over a memory card
2. Click pencil icon
3. Change content to: "User strongly prefers dark mode and brief answers"
4. Change importance to: 9
5. Click "Update"

**Expected:**

- ✅ Dialog opens with existing data
- ✅ Changes saved successfully
- ✅ Card updates immediately
- ✅ Importance star updated

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.7: Delete Memory

**Steps:**

1. Hover over a memory card
2. Click trash icon (red)
3. Confirm deletion in alert

**Expected:**

- ✅ Confirmation dialog appears
- ✅ Memory removed from list
- ✅ Tab counts updated
- ✅ UI updates smoothly

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.8: Chat Auto-Injection

**Steps:**

1. Create a new chat
2. Ask: "What are my UI preferences?"
3. Wait for AI response

**Expected:**

- ✅ AI mentions dark mode preference
- ✅ AI mentions concise responses preference
- ✅ Response is contextually aware
- ✅ Memory access count incremented (check in Memory Manager)

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.9: Memory Access Tracking

**Steps:**

1. Go back to Settings → Memory
2. Check the memory about preferences
3. Verify "Used 1 time" counter

**Expected:**

- ✅ Access count updated from 0 to 1
- ✅ Counter visible on memory card

**Status:** [ ] Pass / [ ] Fail

---

### Test 1.10: API Endpoints (Optional - Developer)

**Test with curl:**

```bash
# Get all memories
curl http://localhost:3000/api/memory

# Search memories
curl -X POST http://localhost:3000/api/memory/search \
  -H "Content-Type: application/json" \
  -d '{"query": "photography", "limit": 5}'
```

**Expected:**

- ✅ GET returns array of memories
- ✅ POST search returns relevant results
- ✅ Response includes similarity scores

**Status:** [ ] Pass / [ ] Fail

---

## Part 2: Advanced Image Tools Testing

### Test 2.1: Image Tools Page Access

**Steps:**

1. Navigate to: http://localhost:3000/tools/image
2. Verify page loads

**Expected:**

- ✅ "Advanced Image Tools" header
- ✅ Upload area visible with icon
- ✅ "Choose File" button

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.2: Image Upload

**Steps:**

1. Click "Choose File" button
2. Select a test image (JPG/PNG)
3. Wait for upload

**Expected:**

- ✅ Image displays in preview area
- ✅ "Change Image" button appears
- ✅ Right panel shows "Adjustments" controls
- ✅ Two tabs: "Presets" and "Manual"

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.3: Apply Preset - Instagram Post

**Steps:**

1. Upload an image
2. Click "Presets" tab
3. Under "Social" category, click "Instagram Post"
4. Wait for processing

**Expected:**

- ✅ "Processing..." state visible
- ✅ Image resized to 1080x1080
- ✅ Before/After comparison slider appears
- ✅ "Download" button visible
- ✅ Badge shows "Applied" on preset

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.4: Before/After Slider

**Steps:**

1. After applying preset, drag the slider left/right
2. Test touch/mouse interaction

**Expected:**

- ✅ Slider moves smoothly
- ✅ "Before" label on left
- ✅ "After" label on right
- ✅ Visual split updates in real-time
- ✅ Handle has left/right arrows

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.5: Test Multiple Presets

**Test each category:**

- Social: Instagram Story (1080x1920)
- Web: Hero Image (1920x1080)
- Print: 4x6 Photo (1800x1200)
- Creative: Vintage Look

**Expected:**

- ✅ Each preset applies correctly
- ✅ Dimensions match expected
- ✅ Filters apply as described
- ✅ Processing completes <5 seconds

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.6: Manual Adjustments

**Steps:**

1. Upload fresh image
2. Click "Manual" tab
3. Adjust sliders:
   - Brightness: +30
   - Contrast: +20
   - Saturation: -10
   - Quality: 90
4. Click "Apply Adjustments"

**Expected:**

- ✅ Sliders move smoothly
- ✅ Values display correctly
- ✅ Processing completes
- ✅ Before/After slider appears
- ✅ Visual changes match settings

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.7: Download Processed Image

**Steps:**

1. After processing, click "Download" button
2. Check downloaded file

**Expected:**

- ✅ File downloads successfully
- ✅ Filename format: `edited-image-{timestamp}.jpg`
- ✅ Image matches processed version
- ✅ File opens correctly

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.8: Change Image After Processing

**Steps:**

1. Process an image
2. Click "Change Image" button
3. Upload different image

**Expected:**

- ✅ New image loads
- ✅ Previous processing cleared
- ✅ Presets selection reset
- ✅ Manual sliders reset to defaults

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.9: Test All Preset Categories

**Verify all 11 presets:**

```
Social:
- Instagram Post (1080x1080) ✓
- Instagram Story (1080x1920) ✓
- Twitter Post (1200x675) ✓

Web:
- Hero Image (1920x1080) ✓
- Thumbnail (400x300) ✓

Print:
- 4x6 Photo (1800x1200) ✓
- 5x7 Photo (2100x1500) ✓

Creative:
- Vintage Look (sepia + blur) ✓
- Black & White (grayscale) ✓
- Vibrant (saturation +50) ✓
- Soft Glow (blur + brightness) ✓
```

**Status:** [ ] Pass / [ ] Fail

---

### Test 2.10: Large Image Handling

**Steps:**

1. Upload image >5MB
2. Apply preset
3. Check performance

**Expected:**

- ✅ Upload succeeds
- ✅ Processing completes <10 seconds
- ✅ No browser crashes
- ✅ Memory usage reasonable

**Status:** [ ] Pass / [ ] Fail

---

## Part 3: Integration Testing

### Test 3.1: Memory + Chat Integration

**Steps:**

1. Create memory: "User loves vintage photography filters"
2. Start new chat
3. Upload image to chat (if supported)
4. Ask: "Can you help me edit this photo?"

**Expected:**

- ✅ AI remembers vintage filter preference
- ✅ AI suggests vintage preset
- ✅ Response contextually aware

**Status:** [ ] Pass / [ ] Fail

---

### Test 3.2: Cross-Feature Navigation

**Steps:**

1. Settings → Memory → Create memory
2. Navigate to /tools/image
3. Go back to Settings → Memory
4. Verify memory still exists

**Expected:**

- ✅ State persists across navigation
- ✅ No data loss
- ✅ UI renders correctly

**Status:** [ ] Pass / [ ] Fail

---

## Performance Benchmarks

### Smart Context Memory

- [ ] Memory creation: <500ms
- [ ] Semantic search: <2 seconds
- [ ] Chat injection: <1 second additional latency
- [ ] UI rendering: <100ms

### Advanced Image Tools

- [ ] Image upload: <2 seconds (5MB image)
- [ ] Preset application: <5 seconds
- [ ] Before/After slider: <16ms frame time (60fps)
- [ ] Download: Instant

---

## Bug Report Template

```markdown
### Bug: [Title]

**Feature:** Smart Memory / Image Tools
**Severity:** Critical / High / Medium / Low
**Steps to Reproduce:**

1.
2.
3.

**Expected:**
**Actual:**
**Screenshots:**
**Browser:**
**Console Errors:**
```

---

## Test Summary

**Smart Context Memory:**

- Passed: \_\_ / 10
- Failed: \_\_ / 10
- Success Rate: \_\_%

**Advanced Image Tools:**

- Passed: \_\_ / 10
- Failed: \_\_ / 10
- Success Rate: \_\_%

**Overall Phase 5:**

- Passed: \_\_ / 23
- Failed: \_\_ / 23
- Success Rate: \_\_%

---

## Sign-Off

- [ ] All critical tests passed
- [ ] No blocking bugs found
- [ ] Performance acceptable
- [ ] Ready for production deployment

**Tester:** ******\_\_\_******  
**Date:** ******\_\_\_******  
**Notes:** ******\_\_\_******

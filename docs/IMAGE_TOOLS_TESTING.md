# Image Tools - Quick Testing Guide

## Prerequisites

✅ Dev server running at http://localhost:3000  
✅ Test image file ready (JPG/PNG, any size)

---

## Test 1: Page Access (10 seconds)

**Steps:**

1. Open browser: http://localhost:3000/tools/image
2. Verify page loads

**Expected:**

- ✅ "Advanced Image Tools" header visible
- ✅ Upload area with cloud icon
- ✅ "Choose File" button visible

**Status:** [ ] Pass / [ ] Fail

---

## Test 2: Image Upload (30 seconds)

**Steps:**

1. Click "Choose File" button
2. Select any image (JPG/PNG)
3. Wait for upload

**Expected:**

- ✅ Image displays in preview
- ✅ "Change Image" and "Download" buttons appear
- ✅ Right panel shows "Adjustments" card
- ✅ Two tabs visible: "Presets" and "Manual"

**Status:** [ ] Pass / [ ] Fail

---

## Test 3: Apply Instagram Post Preset (1 minute)

**Steps:**

1. Upload image (if not already)
2. Click "Presets" tab
3. Under "Social" category, click "Instagram Post"
4. Wait 2-5 seconds for processing

**Expected:**

- ✅ Processing state shows briefly
- ✅ Image resized to 1080x1080
- ✅ Before/After comparison slider appears
- ✅ "Applied" badge on Instagram Post button
- ✅ Download button enabled

**Status:** [ ] Pass / [ ] Fail

---

## Test 4: Before/After Slider (30 seconds)

**Steps:**

1. After preset applied, find the slider handle
2. Drag slider left and right
3. Try both mouse and touch (if applicable)

**Expected:**

- ✅ Slider moves smoothly
- ✅ Left side shows "Before" label
- ✅ Right side shows "After" label
- ✅ Image split updates in real-time
- ✅ Handle has double-arrow icon

**Status:** [ ] Pass / [ ] Fail

---

## Test 5: Manual Adjustments (1 minute)

**Steps:**

1. Click "Manual" tab
2. Adjust sliders:
   - Brightness: +30
   - Contrast: +20
   - Saturation: -10
   - Quality: 90
3. Click "Apply Adjustments"

**Expected:**

- ✅ Sliders responsive
- ✅ Values update correctly
- ✅ Processing completes <5 seconds
- ✅ Before/After slider shows changes
- ✅ Visual matches settings

**Status:** [ ] Pass / [ ] Fail

---

## Test 6: Download Image (30 seconds)

**Steps:**

1. After processing, click "Download" button
2. Check downloaded file

**Expected:**

- ✅ File downloads successfully
- ✅ Filename: `edited-image-{timestamp}.jpg`
- ✅ Image matches processed version
- ✅ File opens correctly

**Status:** [ ] Pass / [ ] Fail

---

## Test 7: All Presets (3 minutes)

Test each category:

**Social (3 presets):**

- [ ] Instagram Post (1080x1080)
- [ ] Instagram Story (1080x1920)
- [ ] Twitter Post (1200x675)

**Web (2 presets):**

- [ ] Hero Image (1920x1080)
- [ ] Thumbnail (400x300)

**Print (2 presets):**

- [ ] 4x6 Photo (1800x1200)
- [ ] 5x7 Photo (2100x1500)

**Creative (4 presets):**

- [ ] Vintage Look (sepia + blur)
- [ ] Black & White (grayscale)
- [ ] Vibrant (saturation +50)
- [ ] Soft Glow (blur + brightness)

**Expected:**

- ✅ All presets process without errors
- ✅ Dimensions match descriptions
- ✅ Effects apply correctly
- ✅ Processing time <5 seconds each

**Status:** [ ] Pass / [ ] Fail

---

## Test 8: Change Image (30 seconds)

**Steps:**

1. Process an image
2. Click "Change Image" button
3. Upload different image

**Expected:**

- ✅ New image loads
- ✅ Previous processing cleared
- ✅ Preset selection reset
- ✅ Manual sliders back to defaults

**Status:** [ ] Pass / [ ] Fail

---

## Performance Check

- [ ] Upload time: <2 seconds (5MB image)
- [ ] Processing time: <5 seconds
- [ ] Slider FPS: Smooth (60fps)
- [ ] No browser crashes
- [ ] Memory usage: Reasonable

---

## Bug Report

If any test fails, note:

- Test number: \_\_\_\_
- What happened: \_\_\_\_
- Browser console errors: \_\_\_\_
- Screenshot: \_\_\_\_

---

## Summary

**Tests Passed:** **_ / 8  
**Success Rate:** _**%

**Ready for Production?** [ ] Yes / [ ] No

---

## Next: After All Tests Pass

1. ✅ Report results
2. Fix any bugs found
3. Git commit both features
4. Push to GitHub
5. Update documentation

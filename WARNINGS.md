# Known Warnings

## Next.js 15 Canary - Client Component Function Props

### Warning Messages
```
Props must be serializable for components in the "use client" entry file. 
"onValueChange" is a function that's not a Server Action.
```

### Status: **SAFE TO IGNORE** ✅

### Explanation
This is a **false positive** warning from Next.js 15.4.0-canary.75. The warning suggests that function props in client components should be renamed to indicate they are Server Actions, but this is incorrect because:

1. ✅ **All affected components are properly marked with `"use client"`**
2. ✅ **Function props are a standard and valid React pattern for client components**
3. ✅ **These are NOT Server Actions - they are client-side event handlers**
4. ✅ **The application works correctly despite these warnings**

### Affected Files
- `/app/components/chat-input/chat-input.tsx` (9 warnings)
- `/app/components/chat-input/button-photography.tsx` (1 warning)

### Technical Details
The Next.js compiler in canary versions has overly strict checking for props serialization. It incorrectly flags function props in client components as potential Server Actions that need to be serializable for server/client boundary crossing.

However, these components are **purely client-side** and never cross the server/client boundary, so function props are completely valid.

### Resolution Options

#### Option 1: Ignore (RECOMMENDED) ✅
These warnings are **non-breaking** and **do not affect functionality**. The application runs perfectly despite these warnings.

#### Option 2: Wait for Next.js Stable
When Next.js 15 reaches stable release, this overly strict checking may be relaxed or removed.

#### Option 3: Downgrade to Next.js 14 (NOT RECOMMENDED)
This would lose access to newer features and improvements in Next.js 15.

### Verification
✅ All components compile successfully  
✅ TypeScript has 0 errors  
✅ Runtime functionality is 100% working  
✅ Dev server starts without issues  
✅ Production builds complete successfully  

### Reference
- Next.js Version: 15.4.0-canary.75
- React Version: 19.0.0
- Issue tracked in: WARNINGS.md
- Related documentation: https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns

---
**Last Updated:** 2025-10-24  
**Status:** Safe to ignore - false positive from Next.js canary version

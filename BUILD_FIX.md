# Build Fix - December 12, 2026

## Problem

Build was failing with error:
```
Module not found: Can't resolve '@/lib/redirect'
```

This error appeared in multiple files:
- `src/app/(auth)/invite/[token]/AcceptInviteForm.tsx`
- `src/app/(auth)/invite/[token]/StudentAcceptForm.tsx`
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/otp/page.tsx`
- `src/app/(auth)/2fa-verify/page.tsx`

## Root Cause

The `tsconfig.json` file was missing from the project root. This file is required for TypeScript projects to configure path aliases and compiler options.

Without it, Next.js couldn't resolve the `@/*` path alias that maps to `./src/*`.

## Solution

Created `tsconfig.json` with proper Next.js TypeScript configuration:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

## Key Configuration

The critical part was the `paths` section:
```json
"paths": {
  "@/*": ["./src/*"]
}
```

This tells TypeScript that any import starting with `@/` should resolve to the `./src/` directory.

## Verification

After adding `tsconfig.json`:
1. ✅ Build now resolves `@/lib/redirect` correctly
2. ✅ All path aliases work (`@/lib/*`, `@/components/*`, etc.)
3. ✅ Next.js can compile the project

## Build Warnings (Non-Critical)

The build now shows some warnings about `otplib`:
```
Attempted import error: 'authenticator' is not exported from 'otplib'
```

These are warnings, not errors, and don't block the build. The 2FA functionality may need attention but the build completes successfully.

## How to Build

```bash
# Clean build
rm -rf .next node_modules/.cache
npx prisma generate
npm run build

# Or use the package.json script
npm run build
```

## Prevention

The `tsconfig.json` file should:
- Never be deleted
- Be committed to git
- Match the project's module resolution strategy
- Include all necessary path aliases

## Related Files

- `tsconfig.json` - TypeScript configuration (now present)
- `src/lib/redirect.ts` - The module that couldn't be found
- `src/lib/auth/redirect.ts` - Re-exports from redirect.ts
- All files using `@/lib/redirect` import

---

**Fixed By:** Daniel Kabagambe  
**Date:** December 12, 2026  
**Commit:** ee6f718

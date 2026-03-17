# Testing Iris App Locally

## Overview
Iris is a Next.js 14 (App Router) app using Clerk for auth, Convex for the backend/database, and Tailwind CSS + shadcn/ui for styling.

## Prerequisites
- Node.js installed
- `npm install` in the repo root

## Environment Variables
The app requires three env vars in `.env.local`:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (starts with `pk_`)
- `CLERK_SECRET_KEY` (starts with `sk_`)
- `NEXT_PUBLIC_CONVEX_URL` (Convex deployment URL)

See `.env.local.example` for reference.

## Devin Secrets Needed
- `IRIS_CLERK_PUBLISHABLE_KEY` - Clerk publishable key for Iris
- `IRIS_CLERK_SECRET_KEY` - Clerk secret key for Iris
- `IRIS_CONVEX_URL` - Convex deployment URL for Iris

## Running the Dev Server
```bash
npm run dev
# or
npx next dev -p 3000
```

## Lint & Type Checks
```bash
npm run lint
# or
npx next lint
```

## Testing Without Real Credentials
If Clerk/Convex credentials are not available, you can still do **visual/UI testing** with these workarounds:

1. **Bypass Clerk middleware**: Temporarily replace `middleware.ts` content with a pass-through:
   ```ts
   import { NextResponse } from "next/server";
   import type { NextRequest } from "next/server";
   export default function middleware(_req: NextRequest) {
     return NextResponse.next();
   }
   ```

2. **Remove providers from root layout**: Temporarily strip `ClerkProvider` and `ConvexClientProvider` from `app/layout.tsx` so pages can render without valid credentials.

3. **Create standalone test pages**: For pages that use Clerk hooks (`useUser`) or Convex hooks (`useQuery`, `useMutation`), create temporary copies without those hooks to verify visual layout.

4. **Use curl for redirect testing**: `curl -s -o /dev/null -w "%{http_code} %{redirect_url}" http://localhost:3000/` is more reliable than the browser for verifying server-side redirects.

**Important**: Always revert these temporary changes after testing. Do NOT commit them.

## Key Architecture Notes
- `app/layout.tsx` wraps all pages in `ClerkProvider` > `ConvexClientProvider`
- `middleware.ts` uses Clerk's `authMiddleware` to protect routes and handle redirects
- The root page (`app/page.tsx`) redirects to `/sign-in` using Next.js `redirect()`
- The onboarding page (`app/onboarding/page.tsx`) is client-side rendered and depends on both Clerk and Convex hooks
- All pages under `app/` inherit the root layout — nested layouts cannot override the root `<html>`/`<body>` tags

## Common Issues
- **Blank page with placeholder credentials**: ClerkProvider and ConvexProvider crash silently when given invalid credentials, producing a blank page or 500 error. Use the workarounds above.
- **Port already in use**: Kill the existing process with `fuser -k 3000/tcp` before restarting the dev server.
- **No CI configured**: This repo has no GitHub Actions or CI pipelines as of the initial setup.

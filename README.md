# Iris MVP

Two-sided marketplace connecting businesses with builders.

## Stack

- Next.js 14 (App Router)
- Convex (database + backend)
- Clerk (authentication)
- Vercel (deployment)

## Setup

1. Clone repo
2. Copy `.env.local.example` to `.env.local` and fill in values
3. Run `npx convex dev` in one terminal
4. Run `npm run dev` in another terminal

## Environment Variables

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CONVEX_URL`

## Deploy

Push to GitHub → connect to Vercel → add env vars → deploy.

Run `npx convex deploy` for production Convex deployment.

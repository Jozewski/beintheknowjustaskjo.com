# Be In The Know - Just Ask JO

A Next.js application for legislative awareness, AI chat assistance, and content sync workflows.

## Requirements

- Node.js 20+
- npm 10+
- MongoDB database
- API keys for Gemini and LegiScan

## Setup

1. Install dependencies:
   npm install
2. Create local environment file:
   - Copy `.env.local.example` to `.env.local`
   - Fill in required values (at minimum: `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `LEGISCAN_API_KEY`, `ADMIN_SECRET`)
3. Start development server:
   npm run dev
4. Open:
   http://localhost:3001

## Run Locally

- Dev server: `npm run dev`
- Production build: `npm run build`
- Start production server: `npm run start`
- Lint: `npm run lint`

### Data / Sync Scripts

- Migrate content: `npm run migrate:content`
- Seed embeddings: `npm run seed:embeddings`
- Manual LegiScan sync: `npm run legiscan:sync`

## Deploy (Vercel)

1. Push this repository to GitHub.
2. In Vercel, import the GitHub repository.
3. Set all environment variables from `.env.local.example` in Vercel Project Settings.
4. Deploy the `main` branch.

This project includes scheduled jobs in `vercel.json`:

- `/api/admin/freshness` every Monday at 09:00 UTC
- `/api/legiscan/sync` every Sunday at 04:00 UTC

## Notes

- Do not commit `.env.local`.
- Keep secrets only in local env files and deployment platform env settings.

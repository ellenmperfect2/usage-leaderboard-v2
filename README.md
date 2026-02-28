# AI Adoption Leaderboard

A Next.js dashboard that ranks users by AI product usage, pulling live data from [Orb's Licenses API](https://docs.withorb.com) on every page load. No database, no caching — always fresh.

## Features

- Live leaderboard ranked by `consumed_credits` descending
- 🥇🥈🥉 podium cards + gold/silver/bronze row highlighting for top 3
- Utilization progress bar (consumed / allocated × 100%) with color coding
- Active / Inactive status badges
- Handles pagination across large license sets
- Loading skeleton + error state with retry
- Fully mobile responsive

## Prerequisites

- Node.js 18+
- An [Orb](https://withorb.com) account with:
  - An API key
  - A subscription that has Licenses enabled
  - The subscription ID and license type ID (find both in the Orb dashboard under the subscription's **Licenses** tab)

## Local Development

1. **Clone the repo**

   ```bash
   git clone <your-repo-url>
   cd ai-adoption-leaderboard
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set environment variables**

   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` and fill in your real values:

   ```
   ORB_API_KEY=orb_live_...
   ORB_SUBSCRIPTION_ID=sub_...
   ORB_LICENSE_TYPE_ID=lt_...
   ```

4. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this repo to GitHub (or another Git provider).

2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.

3. In the Vercel project settings, add the following **Environment Variables**:

   | Name | Value |
   |------|-------|
   | `ORB_API_KEY` | Your Orb API secret key |
   | `ORB_SUBSCRIPTION_ID` | The subscription ID |
   | `ORB_LICENSE_TYPE_ID` | The license type ID |

   > These variables are server-only and will never be exposed to the browser.

4. Deploy. Vercel will build and serve the app automatically.

## Architecture

```
/app
  page.tsx                  # Client component — fetches /api/leaderboard, renders table
  /api
    /leaderboard/route.ts   # Server Route Handler — calls Orb, returns ranked JSON
/lib
  orb.ts                    # fetchLicenseUsage() with cursor-based pagination
.env.local.example          # Documents required env vars (no real values)
```

- The Orb API key is **only used server-side** in `/api/leaderboard/route.ts` via `lib/orb.ts`.
- `cache: "no-store"` ensures every request fetches fresh data from Orb.
- `export const dynamic = "force-dynamic"` prevents Next.js from statically rendering the API route.

## Environment Variables Reference

| Variable | Description |
|----------|-------------|
| `ORB_API_KEY` | Orb API secret key (starts with `orb_live_` or `orb_test_`) |
| `ORB_SUBSCRIPTION_ID` | ID of the subscription to query |
| `ORB_LICENSE_TYPE_ID` | ID of the license type to filter by |

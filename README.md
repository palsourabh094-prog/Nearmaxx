# NEARMAXX

Making every local skill discoverable.

NEARMAXX is an interactive prototype for a two-sided local services marketplace. The Bengaluru demo brings customers, independent professionals and marketplace operators into the same booking workflow. The launch catalogue covers Home Repair, Beauty & Grooming, and Fitness.

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Installation needs npm registry access unless dependencies are cached. Running the installed app needs no network integrations, credentials, API keys or environment file.

For a production preview, run `npm run build` followed by `npm start`. The project uses standard Next.js build settings and can be imported into a Vercel project with no environment variables. A deployment would still use isolated, browser-local demo data.

## What you can do

| Experience   | Available workflows                                                                                                                                                                                              |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Marketplace  | Search by skill, service or name. Filter by neighbourhood distance, price, ratings, availability, experience and simulated verification. Browse grid, list or illustrative map views. Save and compare profiles. |
| Customer     | Create or select a local demo account, book a service in INR, message providers, reschedule or cancel, follow notifications, and review completed bookings.                                                      |
| Professional | Publish a profile, manage services and packages, set working hours and blocked dates, accept and complete bookings, communicate with customers, and inspect net earnings.                                        |
| Admin        | Inspect marketplace metrics and bookings, approve simulated verification, flag providers, moderate reviews and disputes, configure launch categories, and adjust the commission on future bookings.              |

Click **Demo mode** to switch roles or restore the original data. See [DEMO_GUIDE.md](DEMO_GUIDE.md) for the presentation walkthrough.

## Stack and checks

Next.js App Router, React, strict TypeScript, Tailwind CSS and project styles, Lucide, locally bundled Manrope, Zod, Sonner and Recharts. The [architecture notes](ARCHITECTURE.md) describe the demo repository and financial rules.

```sh
npm run typecheck
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

Use `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npm run test:e2e` to test an existing local preview. `GET /api/health` reports whether the application server is running.

All profiles, reviews, transactions and activity are fictional. Images are generated editorial assets stored locally in `public/images`. The repository license is in [LICENSE](LICENSE).

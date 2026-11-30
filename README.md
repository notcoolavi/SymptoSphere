# SymptoSphere

A symptom checker built as a Next.js 15 app for Vercel. Describe symptoms in plain words (typos, negations and some Hindi are understood) or add a photo, and it ranks possible conditions, explains why, shows home-care tips, flags urgent combinations and finds nearby hospitals.

> **Student project for education only. Not medical advice.** The `/model` page explains what it can and cannot do.

## What is inside

| Area | What it does |
|---|---|
| Language | Typo repair, negation scope ("no fever, just a cough"), 190 symptoms, romanised Hindi phrases |
| Ranking | Naive Bayes over 82 conditions with priors, optional age and sex, temperature-calibrated probabilities |
| Explainability | Each result lists which symptoms supported it most |
| Safety | Red-flag rules run before ranking; remedies are filtered so no medicine or dose is shown; photo-scan output is limited to a fixed list of visible signs |
| Live data | Wikipedia summaries (filtered for treatment text), OpenStreetMap Overpass with three-mirror fallback, optional Google Places, emergency number by time zone |
| Reliability | Server-side API routes, input validation, same-origin check, rate limiting (Upstash Redis optional), caching, `/api/health` |
| Quality | 57 tests, offline evaluation (`npm run evaluate`), CI, strict security headers |

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm test
npm run typecheck && npm run lint
npm run evaluate     # re-fits calibration and rewrites data/metrics.json
```

No keys are needed. Copy `.env.example` to `.env.local` to switch on optional features.

## Deploy to Vercel

1. Push the repo to GitHub and import it at vercel.com/new. No build settings are needed.
2. Optional environment variables:
   - `ANTHROPIC_API_KEY` turns on photo scan (also set a spend limit in the Anthropic console).
   - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` make rate limits hold across all instances.
   - `GOOGLE_PLACES_KEY` improves clinic phone numbers. It is server-side only.
3. `vercel.json` pins functions to `bom1` (Mumbai). Change it if your users are elsewhere.
4. Open `/api/health` after deploying to confirm which services are on.

The old `NEXT_PUBLIC_GOOGLE_PLACES_KEY` is no longer read. Rename it to `GOOGLE_PLACES_KEY` and delete the public one.

## How the model is evaluated

`scripts/evaluate.ts` simulates patients with a process different from the one the classifier assumes (a random 2 to 6 mentioned symptoms, forgotten symptoms, noise). It fits the temperature on one split, reports on another, and scores the text reader on two hand-labelled sets in `tests/fixtures/`.

Current results on 16,400 simulated patients: top-3 93.6%, top-1 76.9%, calibration error 0.034. The model ranks about as well as a plain overlap rule; its advantage is better probabilities, priors and explanations. Simulated data is easier than real data, so real accuracy will be lower.

## Refreshing the data

`data/sources.json` can point to a public symptom CSV. `npm run update-db` (also a weekly GitHub Action) rebuilds `data/learned.json`, maps spellings to the app's symptom names (`data/disease-map.json` maps condition names) and refuses to publish a model that scores worse on held-out rows.

## Layout

```
app/          pages, API routes (nearby, condition-info, scan-photo, health), SEO files
components/   chat UI, results, explanation and care panels
lib/          engine, NLP, wiki, emergency, nearby care, rate limit, photo scan
scripts/      evaluate.ts, update-db.mjs
tests/        unit tests and labelled fixtures
data/         learned.json, calibration.json, metrics.json
```

Built by 404avinotfound. Wikipedia text is CC BY-SA 4.0; map data is © OpenStreetMap contributors.

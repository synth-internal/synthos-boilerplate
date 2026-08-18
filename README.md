# synthos-boilerplate

The consistent starting point for every SynthOS project. A minimal-but-complete
**Vite + React + TypeScript + Tailwind** app with the seams every project needs
already wired up:

- **Supabase** client (`src/lib/supabase.ts`) from the public `SUPABASE_URL` /
  `SUPABASE_ANON_KEY`.
- **Sentry** error monitoring (`src/lib/sentry.ts`) from `SENTRY_DSN`.
- **Google Analytics** (`src/lib/analytics.ts`) from `GA4_MEASUREMENT_ID`.
- **Feedback widget** (`src/lib/feedback.ts`) — SynthOS's own in-product feedback
  widget, auto-embedded via `initFeedbackWidget()` from `FEEDBACK_PROJECT_ID` /
  `FEEDBACK_WIDGET_URL`. It's a platform capability every project gets for free —
  **keep it wired; never remove `initFeedbackWidget()` or rebuild feedback from
  scratch** (the founder toggles it in Project Settings → Feedback).

All are **guarded no-ops when their values are unset**, so the app runs
fine before anything is configured. Only these PUBLIC values are baked into the
bundle at build time (see `vite.config.ts`) — never a secret.

## How it's published & served

The SynthOS host serves the committed `dist/` directory **as-is, with no build
at deploy time**. So:

- `dist/` **is committed** (it is the published site). `.gitignore` ignores
  `node_modules/` but not `dist/`.
- Vite is configured with `base: './'` so assets resolve from any path.
- Run `npm install && npm run build` and commit the fresh `dist/` whenever the
  source changes.

## This repo is a GitHub *template*

New SynthOS project repositories are created by **generating from this template**
(Settings → Integrations → GitHub → "Boilerplate template repo"), so every
project is born from this foundation.

## Source of truth & publishing

The source of truth for this template lives in the main SynthOS repo under
`boilerplate/`. It is published up to the standalone `synthos-boilerplate`
template repository by a maintenance script:

```bash
GITHUB_TOKEN=<a token with repo scope> npm run boilerplate:publish
```

That script rebuilds `dist/` and pushes the source + fresh build as one commit,
and marks the repo as a template. **Changes to the boilerplate need a
re-publish** to reach generated projects. The token is read from the environment
— never commit it.

## Local development

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
```

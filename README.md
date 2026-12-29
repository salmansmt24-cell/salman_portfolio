# JS Salman Portfolio — Cloudflare Workers migration

This branch prepares the existing Next.js 15 portfolio for Cloudflare Workers using the OpenNext Cloudflare adapter. It keeps the current Neon PostgreSQL database and existing application routes; it does not migrate or modify database records.

## Runtime and build

- Next.js App Router and existing route handlers run through OpenNext on Cloudflare Workers.
- The existing Neon database remains the source of truth.
- Media currently stored in the Neon `cms_media_assets` table remains there; no storage migration is performed.
- Public HTML template and CMS defaults are embedded into a generated TypeScript module at build time. This avoids runtime filesystem reads in the Workers runtime.
- The Worker is initially available on its `workers.dev` hostname. The production domain is deliberately not configured here.

## Local development

Use Node.js 22 or a compatible current LTS version.

```bash
npm install
cp .dev.vars.example .dev.vars
# Replace the placeholders with staging/test values only.
npm run dev
```

For a production-like Workers runtime preview:

```bash
npm run preview
```

## Required Worker secrets

Configure these as Cloudflare Worker secrets, not committed variables:

- `DATABASE_URL` — use a separate Neon branch/database for staging tests; production credentials only after approval.
- `ADMIN_SESSION_SECRET` — random secret with at least 32 characters.
- `AI_GATEWAY_API_KEY` — required for the portfolio assistant's AI Gateway path.

The `nodejs_compat_populate_process_env` flag makes Worker variables available to the existing `process.env`-based application code.

## Cloudflare Workers Builds settings

Connect this repository to the Worker named `salman-portfolio` (the name must match `wrangler.jsonc`) and set the Git-connected deployment branch to `migration/cloudflare-workers-opennext` — not `main`. Use:

- Root directory: `/`
- Build command: `npm run cf:build`
- Deploy command: `npx opennextjs-cloudflare deploy`

The `WORKER_SELF_REFERENCE` service binding in `wrangler.jsonc` must target `salman-portfolio`. Remove or correct any stale dashboard binding that still targets `salman-portfolio-vercel`. Keep the Worker on its `workers.dev` hostname during validation; do not attach the production custom domain yet.

Set build-time variables/secrets in Workers Builds only where required. Do not expose secret values in logs.

## Safe migration checklist

1. Deploy this branch to a non-production Worker using staging Neon credentials.
2. Verify homepage, service pages, blog index and every blog detail page.
3. Verify admin login/logout, sessions, content editor, collections, media upload/read/delete, Fiverr orders, monthly sales, reports, Google Sheets sync and templates vault.
4. Verify the portfolio assistant and API health endpoint.
5. Compare database row counts and key totals without running schema migrations or destructive writes.
6. Only after all checks pass, configure the custom domain and switch traffic.
7. Keep Vercel and its last READY deployment available for rollback until Cloudflare is stable.

## Important

- Do not point `jssalman.online` or `www.jssalman.online` at this Worker until the staging checklist passes.
- Do not run migrations, seed commands, or schema changes as part of this hosting migration.
- Do not delete or disable the Vercel project during the rollback window.
- Never commit `.dev.vars`, `.env.local`, tokens, or service-account files.

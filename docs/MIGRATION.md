# GUUDLE platform migration

This repository still contains the original HTML, Tailwind, and JavaScript website. The Next.js application was added in the same root on branch `migration/nextjs-saas`. Existing HTML, CSS, JavaScript, images, and uncommitted marketing work were left in place.

## What was already here

- `index.html` and `pages/**/*.html`: public marketing site, about 190 HTML pages, including services, industries, and case studies.
- `assets/css` and `assets/js`: shared navigation, mega menu, theme, and page behavior.
- `pages/saas/*` and `dashboards/*`: a static prototype. Its sign-in form opens a dashboard in the browser and does not check a password.
- `api/*.php`: the existing contact endpoint. It is unchanged.
- `docs/SUPABASE-CONTACT.md`: classic enquiry forms still post to Supabase.
- `ABDI-WELI-DASHBOARD/`: a separate portal kept on disk and not mounted as a SaaS route.

Git status before this work had many uncommitted marketing edits on `main`. Those files were not reverted, reset, or overwritten. This branch was created from that working tree so the edits stayed uncommitted.

## Route map

| Existing file | Next.js route | Behavior |
| --- | --- | --- |
| `index.html` | `/` and `/classic` | `/` is the platform home. `/classic` serves the original homepage unchanged. |
| `pages/about.html` | `/about` and `/pages/about.html` | Short platform about page, plus the original page. |
| `pages/contact.html` | `/contact` and `/pages/contact.html` | `/contact` writes to PostgreSQL. The classic form still uses Supabase. |
| `pages/services/*.html` | `/services` and `/pages/services/...` | Index links to every original service page. |
| `pages/industries/*.html` | `/industries` and `/pages/industries/...` | Same pattern. |
| `pages/our-work.html`, `pages/case-studies/*` | `/work` | Links to the original portfolio. |
| `pages/saas/pricing.html` | `/pricing` | Prices are read from the `Plan` table. |
| `pages/saas/login.html` | `/login` | Real session cookie. The static prototype remains at its old URL. |
| `pages/saas/register.html` | `/register` | Creates an organization, client, user, and trial subscription. |
| `dashboards/admin/index.html` | `/admin` | Database-backed internal workspace. |
| `dashboards/client/index.html` | `/portal` | Tenant-scoped client workspace. |
| `assets/**` | `/assets/**` | Original CSS, JavaScript, and images, with path traversal blocked. |

The long-tail marketing pages are still the original HTML, served by Next.js. They are not rewritten React copies.

## Run locally

PostgreSQL is published on port **5433** so this app does not attach to another database that may already be using 5432.

```bash
docker compose up -d
copy .env.example .env
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open http://localhost:3000. Seed accounts:

- `admin@guudle.example` — super admin, password from `SEED_ADMIN_PASSWORD`
- `hassan@guudle.example` — staff
- `amira@northline.example` — Northline client portal

The seed refuses to run when `NODE_ENV=production` unless `SEED_ALLOW_PRODUCTION=true`.

## Checks

```bash
npm run typecheck
npm test
npm run lint
npm run test:e2e
```

Playwright expects the app and a seeded database. CI runs migration deploy, typecheck, unit tests, and lint against PostgreSQL 16. It does not run Playwright, because that needs a browser install and a running server beyond the database checks.

## Stripe

Leave `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` empty until a Stripe test account exists. Checkout, subscription purchase, the billing portal, and refunds of Stripe payments then show that the credentials are missing. Manual invoice payments still work.

Docker is not required for the schema. If Docker is not installed, `npm run db:up` starts a local PostgreSQL 16-compatible server on port 5433 with the same user, password, and database as `.env.example`. Leave that process running while you migrate, seed, and develop.

When keys exist:

1. Put test price ids on `Plan.stripePriceId`.
2. Point Stripe webhooks to `POST /api/stripe/webhook`.
3. Listen locally with the Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

An invoice is marked paid from the verified webhook, not from the browser success URL.

## Backups and production

- Apply schema changes with `npx prisma migrate deploy`. Do not use `migrate dev` against production.
- Back up with `pg_dump "$DATABASE_URL" --format=custom --file guudle.dump`.
- Restore with `pg_restore --clean --if-exists --dbname "$DATABASE_URL" guudle.dump` only against the intended database.
- Uploaded files live in `storage/private` and must be backed up with the database. They are not stored as blobs in PostgreSQL.
- Set `AUTH_SECRET` to a unique random string of at least 32 characters and set `APP_URL` to the public origin.
- `docker compose` starts Postgres. The `Dockerfile` builds the Next.js app and runs `prisma migrate deploy` before `npm start`.

## Still open

- Pixel-level React conversion of every marketing HTML page.
- Moving private files from local disk to S3 or R2.
- Email delivery for password reset and invoice reminders. There is no mail provider configured, so passwords are set by an admin or at registration and are not emailed.
- Stripe Customer Portal branding and price ids in the Stripe dashboard.

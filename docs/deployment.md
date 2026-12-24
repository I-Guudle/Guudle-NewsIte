# Deployment

Copy `.env.example` to `.env` and set `DATABASE_URL`, `AUTH_SECRET`, and `APP_URL`.

Stripe and SMTP stay blank until those accounts exist. The running app reports them as unconfigured.

Local checks:

```text
npm run db:up
npx prisma migrate deploy
npm run db:seed
npm run typecheck
npm test
npm run dev
```

Docker Compose publishes Postgres on port 5433. The Dockerfile builds the Next.js app and runs `prisma migrate deploy` before `npm start`. The image still copies `pages`, `assets`, and `dashboards` because the classic site is served from those folders.

GitHub Actions runs typecheck, unit tests, and lint against Postgres 16. Playwright is not part of that workflow.

Do not commit `.env`, `.pgdata`, or `storage/private`.

Before release, run `npm run audit`. Terminate TLS at the reverse proxy and set `APP_URL` to the https origin. Take a daily PostgreSQL dump and a copy of `storage/private`, and keep both for 30 days. Restore the dump, restore the storage directory, then run `npx prisma migrate deploy`. Give the application database user only the rights it needs. The `guudle_app` role is the non-owner role used for tenant-scoped writes.

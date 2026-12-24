# Architecture

The repository keeps the original HTML website and adds a Next.js App Router application under `src/`.

Public marketing routes live in `src/app/(marketing)`. Sign-in routes live in `src/app/(auth)`. Internal administration lives under `src/app/admin`. Client workspaces live under `src/app/portal`. Those areas do not share page modules.

Classic HTML, CSS, and JavaScript stay at the repository root and are served by route handlers for `/classic`, `/pages`, `/assets`, and `/dashboards`. New marketing pages reuse published titles and descriptions from those HTML files.

Server actions call `src/server/services`. Services use `src/server/repositories` for enquiries and auth tokens, and `src/server/policies` for tenant checks. Domain rules for invoices, money, and roles stay in `src/lib/permissions`.

PostgreSQL is the system of record, accessed through Prisma. Stripe test mode is optional. When `STRIPE_SECRET_KEY` or `STRIPE_WEBHOOK_SECRET` is missing, checkout stays disabled and the interface says so. An invoice is marked paid only after a recorded payment or a verified webhook.

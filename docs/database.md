# Database

PostgreSQL is required. The local development database listens on port 5433 so it does not take over a Postgres instance already using 5432.

```text
DATABASE_URL=postgresql://guudle:guudle@localhost:5433/guudle?schema=public
```

`npm run db:up` starts an embedded Postgres when Docker is not installed. Data is stored in `.pgdata`, which is gitignored.

Apply schema changes with:

```text
npx prisma migrate deploy
npm run db:seed
```

The seed refuses to run when `NODE_ENV=production` unless `SEED_ALLOW_PRODUCTION=true`.

All customers share this PostgreSQL database. GUUDLE IT SOLUTIONS is the internal organization. Each external customer has its own organization row. Users receive access through `OrganizationMembership`, and the active tenant is loaded from that membership on the server. A browser-supplied organization id is not accepted as proof of membership. Projects, tasks, documents, subscriptions, invoices, and payments store `organizationId`. Tasks also have a database trigger that rejects a task whose organization does not match its project.

Row Level Security is enabled on those tenant tables for the non-owner role `guudle_app`. Tenant writes run inside a transaction that sets `app.tenant_id` and `SET LOCAL ROLE guudle_app`, so a write for the wrong organization fails the policy. The table owner used by normal reads bypasses RLS. Application queries still filter by the membership organization. Custom domains are stored on organization settings for a later phase and are not used for routing.

Money is stored as `DECIMAL(12,2)` major units. Application calculations convert those values to integer cents and write the decimal form back. Card numbers and CVVs are not stored. Stripe is referenced by customer, subscription, payment-intent, checkout-session, refund, and event identifiers. `PaymentWebhookEvent` stores the Stripe event id and type only after the webhook signature has been verified. It does not store the event payload.

Timestamps are stored in UTC. Portal dates are formatted with `OrganizationSetting.timezone` (default `Europe/London`).

Related payment, allocation, invoice, and refund writes run in one database transaction. A verified Stripe event is recorded before it is applied and marked processed only after the related records succeed. A repeated event id is not applied again.

Soft deletion is limited to session revocation (`Session.revokedAt`). Invitations move through `PENDING`, `ACCEPTED`, `REVOKED`, and `EXPIRED` instead of being erased.

Some requested names already exist under the names the application uses:

| Requested record | Prisma model |
| --- | --- |
| Account / authentication identity | `AuthIdentity` (`provider = password`) |
| Password reset and email verification | `AuthToken` purposes `PASSWORD_RESET` and `EMAIL_VERIFY` (SHA-256 hash only) |
| Project milestone | `Milestone` |
| Service | `ServiceOffering` |
| Service instance already used for delivery | `ServiceEngagement`, plus `ServiceInstance` for a customer-owned service |
| SaaS plan | `Plan`; service price is `ServicePlan` |
| Application | `CatalogueApplication`; features stay on `features` |
| Application feature | `CatalogueApplication.features` |
| Pricing plan | `Plan` |
| Pricing plan price | `Plan.priceMonthly`, `Plan.priceAnnual`, and `Plan.currency` |
| Plan entitlement | `Plan.entitlements` |
| Trial policy | `Plan.trialDays` and `CatalogueApplication.trialDays` / `trialAvailable` |
| Trial event | `TrialEvent` (`STARTED`, `EXPIRED`, `CONVERTED`, `CANCELLED`) |
| Invoice line | `InvoiceLine` |
| Support message | `TicketComment` |
| Notification | `PortalNotification` |
| Proposal and estimate already shown in the portal | `Contract.kind` of `PROPOSAL` or `ESTIMATE`, plus `Proposal`, `Estimate`, and `EstimateItem` |

`Role`, `Permission`, and `RolePermission` are the stored catalogue. Application checks still use the role on the user. Platform roles have a null organization id and a partial unique index on `key`. Organization-specific roles use the organization id.

Development seed data creates the permission catalogue, password identities, one subscription item per subscription, a Stripe integration row with secrets left unset, the Standard service plan, and a payment allocation for each succeeded payment that has an invoice.

Uploaded files are written under `storage/private`. The database stores the storage key and metadata, not the file bytes. Task files link a task to a document through `TaskAttachment`.

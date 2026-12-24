# Security

Sessions use an httpOnly cookie named `guudle_session`, signed with `AUTH_SECRET` (at least 32 characters), SameSite=lax, and a 12 hour lifetime.

Roles are `SUPER_ADMIN`, `ADMIN`, `STAFF`, and `CLIENT`. Middleware sends unauthenticated visitors away from `/admin` and `/portal`. A client who opens an admin URL is sent to the client dashboard. Staff who open a portal URL are sent to the admin dashboard. Client queries are scoped by `organizationId`.

Staff cannot refund or void invoices, change the team, write the catalog, or read the audit log.

Public forms are rate limited. Login is rate limited. Registration is rate limited. Password reset is rate limited. Login is not blocked when an email address is unverified, so seeded accounts can still sign in.

Password reset and email verification links are created in the database. They are emailed only when `SMTP_HOST` and `SMTP_FROM` are set. Until then the product states that no email was sent. Development builds can show the link on the page.

Stripe webhook requests must carry a valid signature. The success URL does not mark an invoice paid.

Application routes send a content security policy and `X-Frame-Options: DENY`. The classic HTML site is left off that policy so its existing CDN scripts can load.

## API

External clients use Route Handlers under `/api/v1`. Internal forms use Server Actions. Both call the same service functions and Zod schemas. List endpoints accept `page`, `pageSize` (maximum 50), `q`, `sort`, and `dir`. Responses select display fields and omit password hashes, session keys, document bytes, and internal notes. Errors return a short message and an HTTP status. Stack traces and database errors are not returned.

Cookie-authenticated mutations reject a foreign `Origin`. SameSite=lax session cookies are not sent on cross-site POST requests. Login, registration, password reset, public enquiries, and `/api/v1` are rate limited.

## Audit and retention

Privileged changes, financial events, invitations, uploads, and access changes write an `AuditLog` row with the actor, action, and record id. Login attempts write a `LoginEvent` with the email, success flag, and IP address. Logs do not store passwords, session tokens, card data, or webhook payloads.

Account deletion is a suspension: the user status becomes `SUSPENDED` and open sessions are revoked. Records the user created stay in place so invoices and audit history remain. Organization settings keep the workspace timezone and currency.

Development database files in `.pgdata` and private uploads in `storage/private` are local only. Production backups should be a daily PostgreSQL dump retained for 30 days, plus a copy of `storage/private` retained for the same period. Restore by loading the dump, copying the storage directory, and running `npx prisma migrate deploy`. The application database user should not be a superuser. Row Level Security for tenant writes uses the `guudle_app` role.

Run `npm run audit` before a production release. Secrets belong in the host environment. `.env.example` contains placeholders only.

Redirects that accept a path must use `safeAppPath`, which allows only same-site paths. Production traffic should use HTTPS at the reverse proxy. `APP_URL` must be the https origin in production.

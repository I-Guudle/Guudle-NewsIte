# Guudle Contact Forms → Supabase

Classic public website enquiries (HTML5 + vanilla JS) post to Supabase. The Next.js marketing app at `/contact` uses PostgreSQL via Prisma and is **not** covered here.

## Connected project

- URL: `https://bzscddsgwgauqvfmdooc.supabase.co`
- Table: `Guudleitsolutions`
- Browser config: `assets/js/supabase-config.local.js` (publishable key only; gitignored)

### Local setup

1. Copy `assets/js/supabase-config.local.example.js` → `assets/js/supabase-config.local.js`
2. Set `url`, `anonKey` (publishable), and `table: 'Guudleitsolutions'`
3. Preview: `node tools/preview-server.mjs` → `http://127.0.0.1:8877`
4. Apply schema/policies in the Supabase SQL Editor: `database/RUN_IN_SUPABASE.sql`, then `database/migrations/005_tighten_anon_rls.sql` if loose anon policies were applied earlier.

Never commit `supabase-config.local.js` or service-role keys.

## Submission path

Shared module: `assets/js/contact-form.js` (`window.GuudleContact`)

- REST `POST` to `/rest/v1/Guudleitsolutions`
- Header `Prefer: return=minimal` (anon cannot `SELECT` rows back)
- Client strips `status`, `archived_at`, `internal_notes`, and timestamps from payloads
- Honeypot, minimum fill time, and cooldown reduce spam (honeypot / fast submit shows success without insert)

## Form map (classic site)

| Location | Selector / ID | How it submits |
| --- | --- | --- |
| Homepage | `#hero-contact-form` | Scripts on page + `GuudleContact.autoBind` |
| Contact | `#inquiry-form` | `contact.js` → `GuudleContact.submitFromForm` (multi-step; demo via `?intent=demo`) |
| Service landings (~100) | `#svc-contact-form` | `service-landing-core.js` (lazy-loads config + `contact-form.js`) |
| Technology | `.cpox-contact-form` | `service-landing-core.js` |
| SaaS HTML heroes | `#hero-contact-form` + `data-guudle-contact` | Page scripts + `autoBind` |
| SaaS support | `.plat-form` + `data-guudle-contact` | `autoBind` |
| Offer popup | `#guudle-offer-form` | `offer-popup.js` lazy-loads config + `contact-form.js` |

**Not stored in Supabase**

- Chatbot (`#chatbot-form`) — UI-only replies in `main.js`
- SaaS prototype login/register (`data-gbp-auth`) — redirects to static dashboards; no Supabase Auth on the public site
- Legacy PHP (`api/submit-inquiry.php`) — used only when Supabase is not configured (static preview server does not run PHP)

## Contact inquiry field mapping

Allowed table columns are filled from the multi-step form:

- `full_name`, `email`, `phone`, `company_name` → `company`, `country`, `preferred_contact` → `preferred_contact_method`
- `budget` → `budget_range`, `project_title` → `project_type`, `existing_url` → `website`
- `project_description` → `message`; checked `services` → `service`
- `job_title` appended to `project_type`; `timeline` and extra textareas appended to `message` under `---`

File attachments on the contact form are validated in the UI only; bytes are not uploaded to Supabase with the publishable key.

## Row Level Security

Intended production rules (`RUN_IN_SUPABASE.sql` / `005_tighten_anon_rls.sql`):

- `anon`: `INSERT` on enquiry columns only, `WITH CHECK` forces `status = 'New'`, no `internal_notes` / `archived_at`
- `anon`: no `SELECT`, `UPDATE`, or `DELETE`
- `authenticated`: CRM `SELECT` / `UPDATE` / `DELETE`

Verify in SQL Editor after migrations. Client-side payload filtering is not a substitute for strict RLS.

## Deploying the static site

1. Deploy HTML, `assets/`, and `pages/` to your host.
2. On the server (or in CI), create `assets/js/supabase-config.local.js` from the example — do not rely on git for the publishable key file.
3. Confirm forms return success and Network tab shows `POST …/rest/v1/Guudleitsolutions` with `201`.
4. Review new rows in Supabase Table Editor (service role / dashboard), not from the browser key.
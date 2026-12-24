# Migration map

The Next.js application was added in the existing repository. The original HTML site was not replaced.

| Previous path | Current path |
| --- | --- |
| `/` classic `index.html` | `/classic` still serves `index.html`. `/` is the Next.js marketing home. `/index.html` redirects to `/classic`. |
| `/pages/**` | Still served as the original HTML. |
| `/work` | `/portfolio` |
| `/industries` | `/solutions` |
| `/admin` | `/admin/dashboard` |
| `/admin/tickets` | `/admin/support` |
| `/admin/catalog` | `/admin/services` |
| `/admin/audit` | `/admin/audit-logs` |
| `/admin/health` | `/admin/settings` |
| `/portal` | `/portal/dashboard` |
| `/portal/tickets` | `/portal/support` |
| `/portal/billing` | `/portal/subscriptions` |
| `/api/stripe/webhook` | `/api/webhooks/stripe` |

Featured service pages at `/services/[slug]` read the matching file under `pages/services/`. Case studies at `/portfolio/[slug]` read `pages/case-studies/`.

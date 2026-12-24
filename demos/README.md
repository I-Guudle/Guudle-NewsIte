# Application demos

This directory holds the public demonstration registry, sample fixtures, and demo-only React screens.

Each application folder contains its route configuration and isolated sample data. The Next.js pages under `src/app/(marketing)/applications/[slug]/demo` render those screens. Demo fixtures are not imported by billing, subscription, or other production services.

Sample data stays in the browser. Reset demo restores the initial fixtures. Public demos do not create customers, invoices, payments, or automation runs.

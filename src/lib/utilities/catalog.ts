export const modules = [
  { name: "CRM", description: "Customers, contacts, and account history in one workspace." },
  { name: "Sales", description: "Pipeline, opportunities, and revenue motion in the same system." },
  { name: "Projects", description: "Plan delivery against the same clients and contracts you sell." },
  { name: "Tasks", description: "Assign work across teams with owners, due dates, and status." },
  { name: "Time", description: "Capture billable time that can be reconciled against invoices." },
  { name: "Invoicing", description: "Issue invoices, record payments, and track what is still outstanding." },
  { name: "Subscriptions", description: "Plans, trials, and Stripe billing when credentials are configured." },
  { name: "Support", description: "Client tickets with priority, status, and a shared comment thread." },
] as const;

export const experiences = [
  {
    title: "Public website",
    body: "The existing GUUDLE marketing site stays available, and this platform adds live pricing, contact enquiries, and sign-in.",
  },
  {
    title: "Super Admin",
    body: "Internal teams manage clients, delivery, contracts, invoices, subscriptions, staff, and the audit trail.",
  },
  {
    title: "Client portal",
    body: "Each customer sees only their own projects, invoices, documents, subscription, and support requests.",
  },
] as const;

export const CATALOGUE = [
  {
    slug: "crm",
    name: "CRM",
    description: "Customers, contacts and account history in one workspace.",
    category: "Customers",
    features: ["Customer 360", "Activity timeline", "Account health", "Relationship mapping", "Customer profiles", "Contact management", "Organization records", "Communication history", "Customer notes", "Follow-up reminders"],
    sortOrder: 1,
  },
  {
    slug: "sales",
    name: "Sales",
    description: "Pipeline, opportunities and revenue motion in the same system.",
    category: "Revenue",
    features: ["Sales pipelines", "Opportunity stages", "Deal values", "Win/loss notes", "Forecast views", "Sales activities", "Deal ownership", "Conversion reporting"],
    sortOrder: 2,
  },
  {
    slug: "project-management",
    name: "Project Management",
    description: "Plan delivery against the same clients and contracts you sell.",
    category: "Delivery",
    features: ["Project workspaces", "Milestones", "Dependencies", "Project timelines", "Project budgets", "Client visibility", "Delivery status", "Project reports"],
    sortOrder: 3,
  },
  {
    slug: "task-management",
    name: "Task Management",
    description: "Assign work across teams without leaving the operating platform.",
    category: "Delivery",
    features: ["Boards and lists", "Task owners", "Due dates", "Priorities", "Subtasks", "Task dependencies", "Recurring work", "Notifications"],
    sortOrder: 4,
  },
  {
    slug: "time-tracking",
    name: "Time Tracking",
    description: "Capture billable time that flows into invoices automatically.",
    category: "Delivery",
    features: ["Start and stop timers", "Timesheets", "Billable and non-billable time", "Project burn", "Employee time entries", "Timesheet approvals", "Billable-hour reporting"],
    sortOrder: 5,
  },
  {
    slug: "estimates",
    name: "Estimates",
    description: "Scope work and convert approved estimates into projects and invoices.",
    category: "Commercial",
    features: ["Estimate line items", "Quantity and rate calculations", "Taxes and discounts", "Client approval", "Version history", "Estimate status tracking", "One-click conversion into a project or invoice where appropriate"],
    sortOrder: 6,
  },
  {
    slug: "proposals",
    name: "Proposals",
    description: "Send branded proposals connected to CRM and sales records.",
    category: "Commercial",
    features: ["Proposal templates", "Branded proposal documents", "Version history", "Client review", "eSignature-ready workflows", "Proposal tracking", "Won-deal handoff", "Conversion to approved project work"],
    sortOrder: 7,
  },
  {
    slug: "invoicing",
    name: "Invoicing",
    description: "Invoice from tracked time, estimates and project retainers.",
    category: "Finance",
    features: ["Invoice creation", "Recurring invoices", "Tax-ready invoice configuration", "Payment reminders", "Partial payment support", "Invoice PDF generation", "Client portal", "Outstanding balance tracking", "Credit notes"],
    sortOrder: 8,
  },
  {
    slug: "payments",
    name: "Payments",
    description: "Collect and reconcile payments against the same customer ledger.",
    category: "Finance",
    features: ["Card payments through Stripe", "Supported bank transfers and offline payments", "Partial payments", "Payment reconciliation", "Receipts", "Refund records", "Payment history", "Outstanding balances"],
    sortOrder: 9,
  },
  {
    slug: "automation",
    name: "Automation",
    description: "Trigger follow-ups, tasks and billing events across modules.",
    category: "Operations",
    features: ["Workflow rules", "Reminders", "Sales-to-project handoffs", "Invoice reminders", "Approval workflows", "Task automation", "Subscription notifications", "Scheduled actions", "Execution logs"],
    sortOrder: 10,
  },
  {
    slug: "client-collaboration",
    name: "Client Collaboration",
    description: "Share files, messages and approvals with clients in context.",
    category: "Clients",
    features: ["Shared workspace", "Comments", "Documents", "Client approvals", "Project discussions", "File sharing", "Client login", "Notifications", "Deliverable review"],
    sortOrder: 11,
  },
] as const;

export const PLAN_ENTITLEMENTS: Record<string, string[]> = {
  starter: ["crm", "sales", "task-management", "invoicing", "support"],
  growth: ["crm", "sales", "task-management", "invoicing", "support", "project-management", "time-tracking", "estimates", "proposals", "payments", "client-collaboration"],
  enterprise: ["crm", "sales", "project-management", "task-management", "time-tracking", "estimates", "proposals", "invoicing", "payments", "automation", "client-collaboration", "support"],
};

export function trialEndsAt(start: Date, days: number) {
  return new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
}

export function remainingTrial(endsAt: Date | null, now = Date.now()) {
  if (!endsAt) return null;
  const ms = endsAt.getTime() - now;
  if (ms <= 0) return { expired: true, hours: 0, label: "Trial expired" };
  const hours = Math.ceil(ms / (60 * 60 * 1000));
  const days = Math.ceil(ms / (24 * 60 * 60 * 1000));
  return { expired: false, hours, label: days <= 1 ? `${hours} hours remaining` : `${days} days remaining` };
}

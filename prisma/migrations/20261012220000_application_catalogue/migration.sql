CREATE TYPE "CatalogueStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "DemoAccessMode" AS ENUM ('PUBLIC', 'SIGNED_IN', 'DISABLED');

ALTER TABLE "Subscription" ADD COLUMN "trialStartedAt" TIMESTAMP(3),
ADD COLUMN "trialEndsAt" TIMESTAMP(3),
ADD COLUMN "convertedAt" TIMESTAMP(3);

CREATE TABLE "CatalogueApplication" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "icon" TEXT,
  "imageUrl" TEXT,
  "features" TEXT[],
  "entitlementKey" TEXT NOT NULL,
  "trialAvailable" BOOLEAN NOT NULL DEFAULT true,
  "trialDays" INTEGER NOT NULL DEFAULT 7,
  "demoAvailable" BOOLEAN NOT NULL DEFAULT true,
  "demoPath" TEXT,
  "demoAccess" "DemoAccessMode" NOT NULL DEFAULT 'PUBLIC',
  "status" "CatalogueStatus" NOT NULL DEFAULT 'PUBLISHED',
  "requiredPermission" TEXT,
  "documentationUrl" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CatalogueApplication_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TrialGrant" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "applicationId" TEXT NOT NULL,
  "subscriptionId" TEXT,
  "email" TEXT NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL,
  "endsAt" TIMESTAMP(3) NOT NULL,
  "convertedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TrialGrant_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CatalogueApplication_slug_key" ON "CatalogueApplication"("slug");
CREATE UNIQUE INDEX "CatalogueApplication_entitlementKey_key" ON "CatalogueApplication"("entitlementKey");
CREATE INDEX "CatalogueApplication_status_sortOrder_idx" ON "CatalogueApplication"("status", "sortOrder");
CREATE UNIQUE INDEX "TrialGrant_email_applicationId_key" ON "TrialGrant"("email", "applicationId");
CREATE UNIQUE INDEX "TrialGrant_organizationId_applicationId_key" ON "TrialGrant"("organizationId", "applicationId");
CREATE INDEX "TrialGrant_endsAt_idx" ON "TrialGrant"("endsAt");

ALTER TABLE "TrialGrant" ADD CONSTRAINT "TrialGrant_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TrialGrant" ADD CONSTRAINT "TrialGrant_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "CatalogueApplication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TrialGrant" ADD CONSTRAINT "TrialGrant_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;

INSERT INTO "CatalogueApplication" ("id", "slug", "name", "description", "category", "icon", "features", "entitlementKey", "trialDays", "demoPath", "sortOrder") VALUES
('app_crm', 'crm', 'CRM', 'Customers, contacts and account history in one workspace.', 'Customers', 'CRM', ARRAY['Customer 360','Activity timeline','Account health','Relationship mapping','Customer profiles','Contact management','Organization records','Communication history','Customer notes','Follow-up reminders'], 'crm', 7, '/applications/crm/demo', 1),
('app_sales', 'sales', 'Sales', 'Pipeline, opportunities and revenue motion in the same system.', 'Revenue', 'Sales', ARRAY['Sales pipelines','Opportunity stages','Deal values','Win/loss notes','Forecast views','Sales activities','Deal ownership','Conversion reporting'], 'sales', 7, '/applications/sales/demo', 2),
('app_projects', 'project-management', 'Project Management', 'Plan delivery against the same clients and contracts you sell.', 'Delivery', 'Projects', ARRAY['Project workspaces','Milestones','Dependencies','Project timelines','Project budgets','Client visibility','Delivery status','Project reports'], 'project-management', 7, '/applications/project-management/demo', 3),
('app_tasks', 'task-management', 'Task Management', 'Assign work across teams without leaving the operating platform.', 'Delivery', 'Tasks', ARRAY['Boards and lists','Task owners','Due dates','Priorities','Subtasks','Task dependencies','Recurring work','Notifications'], 'task-management', 7, '/applications/task-management/demo', 4),
('app_time', 'time-tracking', 'Time Tracking', 'Capture billable time that flows into invoices automatically.', 'Delivery', 'Time', ARRAY['Start and stop timers','Timesheets','Billable and non-billable time','Project burn','Employee time entries','Timesheet approvals','Billable-hour reporting'], 'time-tracking', 7, '/applications/time-tracking/demo', 5),
('app_estimates', 'estimates', 'Estimates', 'Scope work and convert approved estimates into projects and invoices.', 'Commercial', 'Estimates', ARRAY['Estimate line items','Quantity and rate calculations','Taxes and discounts','Client approval','Version history','Estimate status tracking','One-click conversion into a project or invoice where appropriate'], 'estimates', 7, '/applications/estimates/demo', 6),
('app_proposals', 'proposals', 'Proposals', 'Send branded proposals connected to CRM and sales records.', 'Commercial', 'Proposals', ARRAY['Proposal templates','Branded proposal documents','Version history','Client review','eSignature-ready workflows','Proposal tracking','Won-deal handoff','Conversion to approved project work'], 'proposals', 7, '/applications/proposals/demo', 7),
('app_invoicing', 'invoicing', 'Invoicing', 'Invoice from tracked time, estimates and project retainers.', 'Finance', 'Invoices', ARRAY['Invoice creation','Recurring invoices','Tax-ready invoice configuration','Payment reminders','Partial payment support','Invoice PDF generation','Client portal','Outstanding balance tracking','Credit notes'], 'invoicing', 7, '/applications/invoicing/demo', 8),
('app_payments', 'payments', 'Payments', 'Collect and reconcile payments against the same customer ledger.', 'Finance', 'Payments', ARRAY['Card payments through Stripe','Supported bank transfers and offline payments','Partial payments','Payment reconciliation','Receipts','Refund records','Payment history','Outstanding balances'], 'payments', 7, '/applications/payments/demo', 9),
('app_automation', 'automation', 'Automation', 'Trigger follow-ups, tasks and billing events across modules.', 'Operations', 'Automation', ARRAY['Workflow rules','Reminders','Sales-to-project handoffs','Invoice reminders','Approval workflows','Task automation','Subscription notifications','Scheduled actions','Execution logs'], 'automation', 7, '/applications/automation/demo', 10),
('app_collaboration', 'client-collaboration', 'Client Collaboration', 'Share files, messages and approvals with clients in context.', 'Clients', 'Clients', ARRAY['Shared workspace','Comments','Documents','Client approvals','Project discussions','File sharing','Client login','Notifications','Deliverable review'], 'client-collaboration', 7, '/applications/client-collaboration/demo', 11);

UPDATE "Plan"
SET "trialDays" = 7,
    "storageMb" = 1024,
    "entitlements" = ARRAY['crm','sales','task-management','invoicing','support'],
    "features" = ARRAY['CRM','Sales','Task Management','Invoicing','Email support']
WHERE "slug" = 'starter';

UPDATE "Plan"
SET "trialDays" = 7,
    "storageMb" = 5120,
    "entitlements" = ARRAY['crm','sales','task-management','invoicing','support','project-management','time-tracking','estimates','proposals','payments','client-collaboration'],
    "features" = ARRAY['Everything in Starter','Project Management','Time Tracking','Estimates','Proposals','Payments','Client Collaboration']
WHERE "slug" = 'growth';

UPDATE "Plan"
SET "trialDays" = 7,
    "storageMb" = 20480,
    "entitlements" = ARRAY['crm','sales','project-management','task-management','time-tracking','estimates','proposals','invoicing','payments','automation','client-collaboration','support'],
    "features" = ARRAY['Every published application','Automation','Audit log','Role controls']
WHERE "slug" = 'enterprise';

GRANT SELECT, INSERT, UPDATE, DELETE ON "CatalogueApplication", "TrialGrant" TO guudle_app;

ALTER TABLE "CatalogueApplication" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TrialGrant" ENABLE ROW LEVEL SECURITY;

CREATE POLICY catalogue_application_read ON "CatalogueApplication"
  USING ("status" = 'PUBLISHED' OR current_setting('app.tenant_scope', true) = 'platform')
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform');

CREATE POLICY tenant_trial_grant ON "TrialGrant"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));

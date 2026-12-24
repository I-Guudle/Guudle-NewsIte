CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REVOKED', 'EXPIRED');
CREATE TYPE "ProposalStatus" AS ENUM ('DRAFT', 'SENT', 'ACCEPTED', 'DECLINED');
CREATE TYPE "EstimateStatus" AS ENUM ('DRAFT', 'SENT', 'ACCEPTED', 'DECLINED', 'EXPIRED');
CREATE TYPE "RefundStatus" AS ENUM ('PENDING', 'SUCCEEDED', 'FAILED');
CREATE TYPE "WebhookEventStatus" AS ENUM ('RECEIVED', 'PROCESSED', 'FAILED');

CREATE TABLE "AuthIdentity" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerSubject" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuthIdentity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RolePermission" (
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId","permissionId")
);

CREATE TABLE "Invitation" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "membershipRole" "MembershipRole" NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING',
    "invitedById" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TaskAttachment" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TaskAttachment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Timesheet" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "status" "TimesheetStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Timesheet_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TimesheetApproval" (
    "id" TEXT NOT NULL,
    "timesheetId" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "decision" "TimesheetStatus" NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TimesheetApproval_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ServicePlan" (
    "id" TEXT NOT NULL,
    "serviceOfferingId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "billingInterval" "BillingInterval" NOT NULL DEFAULT 'MONTHLY',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ServicePlan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ServiceInstance" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "serviceOfferingId" TEXT NOT NULL,
    "servicePlanId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "startedOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ServiceInstance_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SubscriptionItem" (
    "id" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitAmount" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SubscriptionItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Proposal" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "ProposalStatus" NOT NULL DEFAULT 'DRAFT',
    "summary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Proposal_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Estimate" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "proposalId" TEXT,
    "number" TEXT NOT NULL,
    "status" "EstimateStatus" NOT NULL DEFAULT 'DRAFT',
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Estimate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EstimateItem" (
    "id" TEXT NOT NULL,
    "estimateId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitAmount" DECIMAL(12,2) NOT NULL,
    CONSTRAINT "EstimateItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PaymentAllocation" (
    "id" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentAllocation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Refund" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "status" "RefundStatus" NOT NULL DEFAULT 'PENDING',
    "stripeRefundId" TEXT,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PaymentWebhookEvent" (
    "id" TEXT NOT NULL,
    "stripeEventId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" "WebhookEventStatus" NOT NULL DEFAULT 'RECEIVED',
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentWebhookEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StripeCustomerMapping" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "stripeCustomerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StripeCustomerMapping_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ActivityEvent" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ActivityEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IntegrationConfiguration" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "externalAccountId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "IntegrationConfiguration_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "TimeEntry" ADD COLUMN "timesheetId" TEXT;

CREATE UNIQUE INDEX "AuthIdentity_provider_providerSubject_key" ON "AuthIdentity"("provider", "providerSubject");
CREATE INDEX "AuthIdentity_userId_idx" ON "AuthIdentity"("userId");
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");
CREATE INDEX "Session_userId_expiresAt_idx" ON "Session"("userId", "expiresAt");
CREATE INDEX "Role_organizationId_key_idx" ON "Role"("organizationId", "key");
CREATE UNIQUE INDEX "Role_platform_key" ON "Role"("key") WHERE "organizationId" IS NULL;
CREATE UNIQUE INDEX "Role_org_key" ON "Role"("organizationId", "key") WHERE "organizationId" IS NOT NULL;
CREATE UNIQUE INDEX "Permission_key_key" ON "Permission"("key");
CREATE UNIQUE INDEX "Invitation_tokenHash_key" ON "Invitation"("tokenHash");
CREATE INDEX "Invitation_organizationId_email_idx" ON "Invitation"("organizationId", "email");
CREATE UNIQUE INDEX "TaskAttachment_taskId_documentId_key" ON "TaskAttachment"("taskId", "documentId");
CREATE INDEX "Timesheet_organizationId_userId_periodStart_idx" ON "Timesheet"("organizationId", "userId", "periodStart");
CREATE INDEX "TimesheetApproval_timesheetId_idx" ON "TimesheetApproval"("timesheetId");
CREATE UNIQUE INDEX "ServicePlan_serviceOfferingId_name_key" ON "ServicePlan"("serviceOfferingId", "name");
CREATE INDEX "ServiceInstance_organizationId_status_idx" ON "ServiceInstance"("organizationId", "status");
CREATE INDEX "SubscriptionItem_subscriptionId_idx" ON "SubscriptionItem"("subscriptionId");
CREATE INDEX "Proposal_organizationId_status_idx" ON "Proposal"("organizationId", "status");
CREATE UNIQUE INDEX "Estimate_organizationId_number_key" ON "Estimate"("organizationId", "number");
CREATE INDEX "Estimate_organizationId_status_idx" ON "Estimate"("organizationId", "status");
CREATE INDEX "PaymentAllocation_paymentId_idx" ON "PaymentAllocation"("paymentId");
CREATE INDEX "PaymentAllocation_invoiceId_idx" ON "PaymentAllocation"("invoiceId");
CREATE UNIQUE INDEX "Refund_stripeRefundId_key" ON "Refund"("stripeRefundId");
CREATE INDEX "Refund_organizationId_idx" ON "Refund"("organizationId");
CREATE INDEX "Refund_paymentId_idx" ON "Refund"("paymentId");
CREATE UNIQUE INDEX "PaymentWebhookEvent_stripeEventId_key" ON "PaymentWebhookEvent"("stripeEventId");
CREATE INDEX "PaymentWebhookEvent_type_createdAt_idx" ON "PaymentWebhookEvent"("type", "createdAt");
CREATE UNIQUE INDEX "StripeCustomerMapping_organizationId_key" ON "StripeCustomerMapping"("organizationId");
CREATE UNIQUE INDEX "StripeCustomerMapping_stripeCustomerId_key" ON "StripeCustomerMapping"("stripeCustomerId");
CREATE INDEX "ActivityEvent_organizationId_createdAt_idx" ON "ActivityEvent"("organizationId", "createdAt");
CREATE UNIQUE INDEX "IntegrationConfiguration_organizationId_provider_key" ON "IntegrationConfiguration"("organizationId", "provider");
CREATE INDEX "TimeEntry_timesheetId_idx" ON "TimeEntry"("timesheetId");

ALTER TABLE "AuthIdentity" ADD CONSTRAINT "AuthIdentity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Role" ADD CONSTRAINT "Role_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TaskAttachment" ADD CONSTRAINT "TaskAttachment_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TaskAttachment" ADD CONSTRAINT "TaskAttachment_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Timesheet" ADD CONSTRAINT "Timesheet_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Timesheet" ADD CONSTRAINT "Timesheet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TimesheetApproval" ADD CONSTRAINT "TimesheetApproval_timesheetId_fkey" FOREIGN KEY ("timesheetId") REFERENCES "Timesheet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TimesheetApproval" ADD CONSTRAINT "TimesheetApproval_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServicePlan" ADD CONSTRAINT "ServicePlan_serviceOfferingId_fkey" FOREIGN KEY ("serviceOfferingId") REFERENCES "ServiceOffering"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceInstance" ADD CONSTRAINT "ServiceInstance_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceInstance" ADD CONSTRAINT "ServiceInstance_serviceOfferingId_fkey" FOREIGN KEY ("serviceOfferingId") REFERENCES "ServiceOffering"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceInstance" ADD CONSTRAINT "ServiceInstance_servicePlanId_fkey" FOREIGN KEY ("servicePlanId") REFERENCES "ServicePlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SubscriptionItem" ADD CONSTRAINT "SubscriptionItem_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SubscriptionItem" ADD CONSTRAINT "SubscriptionItem_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Proposal" ADD CONSTRAINT "Proposal_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Estimate" ADD CONSTRAINT "Estimate_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Estimate" ADD CONSTRAINT "Estimate_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "Proposal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "EstimateItem" ADD CONSTRAINT "EstimateItem_estimateId_fkey" FOREIGN KEY ("estimateId") REFERENCES "Estimate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PaymentAllocation" ADD CONSTRAINT "PaymentAllocation_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaymentAllocation" ADD CONSTRAINT "PaymentAllocation_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "Invoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "StripeCustomerMapping" ADD CONSTRAINT "StripeCustomerMapping_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ActivityEvent" ADD CONSTRAINT "ActivityEvent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ActivityEvent" ADD CONSTRAINT "ActivityEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "IntegrationConfiguration" ADD CONSTRAINT "IntegrationConfiguration_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TimeEntry" ADD CONSTRAINT "TimeEntry_timesheetId_fkey" FOREIGN KEY ("timesheetId") REFERENCES "Timesheet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

INSERT INTO "AuthIdentity" ("id", "userId", "provider", "providerSubject", "createdAt")
SELECT 'idn_' || "id", "id", 'password', "email", CURRENT_TIMESTAMP FROM "User"
ON CONFLICT ("provider", "providerSubject") DO NOTHING;

INSERT INTO "SubscriptionItem" ("id", "subscriptionId", "planId", "quantity", "unitAmount", "createdAt")
SELECT 'sit_' || s."id", s."id", s."planId", 1,
  CASE WHEN s."billingInterval" = 'ANNUAL' AND p."priceAnnual" IS NOT NULL THEN p."priceAnnual" ELSE p."priceMonthly" END,
  CURRENT_TIMESTAMP
FROM "Subscription" s
JOIN "Plan" p ON p."id" = s."planId"
WHERE NOT EXISTS (SELECT 1 FROM "SubscriptionItem" i WHERE i."subscriptionId" = s."id");

INSERT INTO "PaymentAllocation" ("id", "paymentId", "invoiceId", "amount", "createdAt")
SELECT 'pal_' || p."id", p."id", p."invoiceId", p."amount", p."createdAt"
FROM "Payment" p
WHERE p."invoiceId" IS NOT NULL AND p."status" = 'SUCCEEDED'
  AND NOT EXISTS (SELECT 1 FROM "PaymentAllocation" a WHERE a."paymentId" = p."id");

INSERT INTO "StripeCustomerMapping" ("id", "organizationId", "stripeCustomerId", "createdAt")
SELECT DISTINCT ON (s."organizationId") 'scm_' || s."organizationId", s."organizationId", s."stripeCustomerId", CURRENT_TIMESTAMP
FROM "Subscription" s
WHERE s."stripeCustomerId" IS NOT NULL
ORDER BY s."organizationId", s."createdAt" DESC
ON CONFLICT ("organizationId") DO NOTHING;

INSERT INTO "IntegrationConfiguration" ("id", "organizationId", "provider", "enabled", "createdAt", "updatedAt")
SELECT 'icf_' || o."id", o."id", 'stripe', false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "Organization" o
ON CONFLICT ("organizationId", "provider") DO NOTHING;

INSERT INTO "Permission" ("id", "key", "description") VALUES
('perm_clients_write', 'clients:write', 'Create and update client records'),
('perm_team_write', 'team:write', 'Manage staff accounts'),
('perm_projects_write', 'projects:write', 'Create and update projects'),
('perm_tasks_write', 'tasks:write', 'Create and update tasks'),
('perm_time_write', 'time:write', 'Record time'),
('perm_invoices_write', 'invoices:write', 'Create invoices and record payments'),
('perm_invoices_void', 'invoices:void', 'Void an invoice'),
('perm_invoices_refund', 'invoices:refund', 'Refund a payment'),
('perm_subscriptions_write', 'subscriptions:write', 'Manage subscriptions'),
('perm_tickets_triage', 'tickets:triage', 'Triage support tickets'),
('perm_tickets_create', 'tickets:create', 'Open a support ticket'),
('perm_documents_write', 'documents:write', 'Upload documents'),
('perm_reports_read', 'reports:read', 'Read reports'),
('perm_audit_read', 'audit:read', 'Read the audit log'),
('perm_billing_pay', 'billing:pay', 'Pay an invoice'),
('perm_contracts_write', 'contracts:write', 'Manage contracts'),
('perm_catalog_write', 'catalog:write', 'Manage the catalogue'),
('perm_enquiries_read', 'enquiries:read', 'Read enquiries')
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "Role" ("id", "key", "name", "createdAt") VALUES
('role_super_admin', 'SUPER_ADMIN', 'Super admin', CURRENT_TIMESTAMP),
('role_admin', 'ADMIN', 'Admin', CURRENT_TIMESTAMP),
('role_staff', 'STAFF', 'Staff', CURRENT_TIMESTAMP),
('role_client', 'CLIENT', 'Client', CURRENT_TIMESTAMP)
ON CONFLICT ("key") WHERE "organizationId" IS NULL DO NOTHING;

INSERT INTO "RolePermission" ("roleId", "permissionId")
SELECT r."id", p."id"
FROM "Role" r
JOIN "Permission" p ON (
  (r."key" IN ('SUPER_ADMIN', 'ADMIN'))
  OR (r."key" = 'STAFF' AND p."key" IN ('projects:write', 'tasks:write', 'time:write', 'invoices:write', 'tickets:triage', 'documents:write', 'reports:read', 'contracts:write', 'enquiries:read'))
  OR (r."key" = 'CLIENT' AND p."key" IN ('tickets:create', 'documents:write', 'billing:pay'))
)
WHERE r."organizationId" IS NULL
ON CONFLICT DO NOTHING;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  "Invitation",
  "TaskAttachment",
  "Timesheet",
  "TimesheetApproval",
  "ServicePlan",
  "ServiceInstance",
  "SubscriptionItem",
  "Proposal",
  "Estimate",
  "EstimateItem",
  "PaymentAllocation",
  "Refund",
  "StripeCustomerMapping",
  "ActivityEvent",
  "IntegrationConfiguration"
TO guudle_app;

ALTER TABLE "Invitation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Timesheet" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ServiceInstance" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Proposal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Estimate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Refund" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StripeCustomerMapping" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ActivityEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "IntegrationConfiguration" ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_invitation ON "Invitation"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_timesheet ON "Timesheet"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_service_instance ON "ServiceInstance"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_proposal ON "Proposal"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_estimate ON "Estimate"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_refund ON "Refund"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_stripe_customer ON "StripeCustomerMapping"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_activity ON "ActivityEvent"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_integration ON "IntegrationConfiguration"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));

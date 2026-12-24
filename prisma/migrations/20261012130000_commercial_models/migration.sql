ALTER TYPE "AccountStatus" ADD VALUE IF NOT EXISTS 'TERMINATED';

CREATE TYPE "PlanVisibility" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "OpportunityKind" AS ENUM ('CUSTOM_PROJECT', 'CUSTOM_SAAS');
CREATE TYPE "OpportunityStatus" AS ENUM (
  'SUBMITTED', 'INITIAL_REVIEW', 'DISCOVERY', 'TECHNICAL_ASSESSMENT', 'PROPOSAL_PREPARATION',
  'PROPOSAL_SENT', 'CLIENT_REVIEW', 'NEGOTIATION', 'APPROVED', 'CONTRACT_SIGNED',
  'DEPOSIT_PENDING', 'PROJECT_SETUP', 'IN_DEVELOPMENT', 'TESTING', 'DEPLOYMENT',
  'MAINTENANCE', 'REJECTED', 'CANCELLED', 'ON_HOLD'
);

ALTER TABLE "Organization" ADD COLUMN "suspensionReason" TEXT;
ALTER TABLE "Organization" ADD COLUMN "suspendedAt" TIMESTAMP(3);
ALTER TABLE "Organization" ADD COLUMN "terminatedAt" TIMESTAMP(3);

ALTER TABLE "Plan" ADD COLUMN "stripeAnnualPriceId" TEXT;
ALTER TABLE "Plan" ADD COLUMN "stripeProductId" TEXT;
ALTER TABLE "Plan" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'usd';
ALTER TABLE "Plan" ADD COLUMN "productName" TEXT;
ALTER TABLE "Plan" ADD COLUMN "seatLimit" INTEGER;
ALTER TABLE "Plan" ADD COLUMN "storageMb" INTEGER;
ALTER TABLE "Plan" ADD COLUMN "supportLevel" TEXT;
ALTER TABLE "Plan" ADD COLUMN "setupFee" DECIMAL(12,2);
ALTER TABLE "Plan" ADD COLUMN "usageNotes" TEXT;
ALTER TABLE "Plan" ADD COLUMN "cancellationPolicy" TEXT;
ALTER TABLE "Plan" ADD COLUMN "graceDays" INTEGER NOT NULL DEFAULT 7;
ALTER TABLE "Plan" ADD COLUMN "taxBps" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Plan" ADD COLUMN "visibility" "PlanVisibility" NOT NULL DEFAULT 'PUBLISHED';
ALTER TABLE "Plan" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "Subscription" ADD COLUMN "pendingPlanId" TEXT;
ALTER TABLE "Subscription" ADD COLUMN "pendingInterval" "BillingInterval";

ALTER TABLE "Invoice" ADD COLUMN "purpose" TEXT NOT NULL DEFAULT 'STANDARD';

CREATE TABLE "CommercialOpportunity" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT,
  "kind" "OpportunityKind" NOT NULL,
  "status" "OpportunityStatus" NOT NULL DEFAULT 'SUBMITTED',
  "title" TEXT NOT NULL,
  "companyName" TEXT NOT NULL,
  "contactName" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "industry" TEXT,
  "category" TEXT,
  "summary" TEXT NOT NULL,
  "requirements" TEXT,
  "timeline" TEXT,
  "budgetRange" TEXT,
  "currency" TEXT NOT NULL DEFAULT 'usd',
  "proposedPrice" DECIMAL(12,2),
  "taxBps" INTEGER NOT NULL DEFAULT 0,
  "discount" DECIMAL(12,2),
  "estimateValidUntil" TIMESTAMP(3),
  "depositRequired" DECIMAL(12,2),
  "recurringFee" DECIMAL(12,2),
  "hostingFee" DECIMAL(12,2),
  "salesOwnerId" TEXT,
  "projectManagerId" TEXT,
  "projectId" TEXT,
  "contractId" TEXT,
  "clientApprovedAt" TIMESTAMP(3),
  "internalApprovedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CommercialOpportunity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CommercialComponent" (
  "id" TEXT NOT NULL,
  "opportunityId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "amount" DECIMAL(12,2) NOT NULL,
  "billingInterval" "BillingInterval",
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CommercialComponent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PaymentScheduleItem" (
  "id" TEXT NOT NULL,
  "opportunityId" TEXT NOT NULL,
  "kind" TEXT NOT NULL DEFAULT 'MILESTONE',
  "label" TEXT NOT NULL,
  "amount" DECIMAL(12,2) NOT NULL,
  "dueOn" TIMESTAMP(3),
  "invoiceId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaymentScheduleItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PaymentReminder" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "invoiceId" TEXT,
  "kind" TEXT NOT NULL,
  "channel" TEXT NOT NULL DEFAULT 'record',
  "note" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaymentReminder_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CommercialOpportunity_status_createdAt_idx" ON "CommercialOpportunity"("status", "createdAt");
CREATE INDEX "CommercialOpportunity_organizationId_idx" ON "CommercialOpportunity"("organizationId");
CREATE INDEX "CommercialOpportunity_kind_idx" ON "CommercialOpportunity"("kind");
CREATE INDEX "CommercialComponent_opportunityId_idx" ON "CommercialComponent"("opportunityId");
CREATE INDEX "PaymentScheduleItem_opportunityId_status_idx" ON "PaymentScheduleItem"("opportunityId", "status");
CREATE INDEX "PaymentScheduleItem_invoiceId_idx" ON "PaymentScheduleItem"("invoiceId");
CREATE INDEX "PaymentReminder_organizationId_createdAt_idx" ON "PaymentReminder"("organizationId", "createdAt");
CREATE INDEX "PaymentReminder_invoiceId_kind_idx" ON "PaymentReminder"("invoiceId", "kind");

ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_pendingPlanId_fkey" FOREIGN KEY ("pendingPlanId") REFERENCES "Plan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CommercialOpportunity" ADD CONSTRAINT "CommercialOpportunity_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CommercialOpportunity" ADD CONSTRAINT "CommercialOpportunity_salesOwnerId_fkey" FOREIGN KEY ("salesOwnerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CommercialOpportunity" ADD CONSTRAINT "CommercialOpportunity_projectManagerId_fkey" FOREIGN KEY ("projectManagerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CommercialComponent" ADD CONSTRAINT "CommercialComponent_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "CommercialOpportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PaymentScheduleItem" ADD CONSTRAINT "PaymentScheduleItem_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "CommercialOpportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PaymentReminder" ADD CONSTRAINT "PaymentReminder_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

GRANT SELECT, INSERT, UPDATE, DELETE ON "CommercialOpportunity", "CommercialComponent", "PaymentScheduleItem", "PaymentReminder" TO guudle_app;
ALTER TABLE "CommercialOpportunity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PaymentReminder" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_opportunity ON "CommercialOpportunity"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_payment_reminder ON "PaymentReminder"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));

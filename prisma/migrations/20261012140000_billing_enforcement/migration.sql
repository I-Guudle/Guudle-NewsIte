ALTER TABLE "Invoice" ADD COLUMN "subscriptionId" TEXT;
ALTER TABLE "Payment" ADD COLUMN "method" TEXT;
ALTER TABLE "Payment" ADD COLUMN "reference" TEXT;
ALTER TABLE "Payment" ADD COLUMN "receivedOn" TIMESTAMP(3);
ALTER TABLE "Payment" ADD COLUMN "recordedById" TEXT;

CREATE INDEX "Invoice_subscriptionId_idx" ON "Invoice"("subscriptionId");

ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "BillingPolicy" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "reminderDaysBefore" INTEGER NOT NULL DEFAULT 3,
  "graceDays" INTEGER NOT NULL DEFAULT 7,
  "warningDays" INTEGER NOT NULL DEFAULT 2,
  "terminationNoticeDays" INTEGER NOT NULL DEFAULT 14,
  "suspendScope" TEXT NOT NULL DEFAULT 'SUBSCRIPTION',
  "eligiblePurposes" TEXT[] DEFAULT ARRAY['SUBSCRIPTION']::TEXT[],
  "requireWarning" BOOLEAN NOT NULL DEFAULT true,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BillingPolicy_pkey" PRIMARY KEY ("id")
);

INSERT INTO "BillingPolicy" ("id") VALUES ('default');

CREATE TABLE "ServiceSuspension" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "subscriptionId" TEXT,
  "invoiceId" TEXT,
  "scope" TEXT NOT NULL DEFAULT 'SUBSCRIPTION',
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "reason" TEXT NOT NULL,
  "effectiveAt" TIMESTAMP(3) NOT NULL,
  "liftedAt" TIMESTAMP(3),
  "actorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ServiceSuspension_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AccountReview" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'OPEN',
  "reason" TEXT NOT NULL,
  "invoiceId" TEXT,
  "subscriptionId" TEXT,
  "effectiveAt" TIMESTAMP(3),
  "requestedById" TEXT,
  "decidedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AccountReview_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ServiceSuspension_organizationId_status_idx" ON "ServiceSuspension"("organizationId", "status");
CREATE INDEX "ServiceSuspension_subscriptionId_idx" ON "ServiceSuspension"("subscriptionId");
CREATE INDEX "AccountReview_organizationId_status_idx" ON "AccountReview"("organizationId", "status");
CREATE INDEX "AccountReview_kind_status_idx" ON "AccountReview"("kind", "status");

ALTER TABLE "ServiceSuspension" ADD CONSTRAINT "ServiceSuspension_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceSuspension" ADD CONSTRAINT "ServiceSuspension_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AccountReview" ADD CONSTRAINT "AccountReview_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

GRANT SELECT, INSERT, UPDATE, DELETE ON "BillingPolicy", "ServiceSuspension", "AccountReview" TO guudle_app;

ALTER TABLE "ServiceSuspension" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AccountReview" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "BillingPolicy" ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_service_suspension ON "ServiceSuspension"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));

CREATE POLICY tenant_account_review ON "AccountReview"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));

CREATE POLICY platform_billing_policy ON "BillingPolicy"
  USING (current_setting('app.tenant_scope', true) = 'platform')
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform');

CREATE TYPE "TrialEventKind" AS ENUM ('STARTED', 'EXPIRED', 'CONVERTED', 'CANCELLED');

CREATE TABLE "TrialEvent" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "subscriptionId" TEXT NOT NULL,
  "kind" "TrialEventKind" NOT NULL,
  "detail" TEXT,
  "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TrialEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TrialEvent_subscriptionId_kind_key" ON "TrialEvent"("subscriptionId", "kind");
CREATE INDEX "TrialEvent_organizationId_occurredAt_idx" ON "TrialEvent"("organizationId", "occurredAt");

ALTER TABLE "TrialEvent" ADD CONSTRAINT "TrialEvent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TrialEvent" ADD CONSTRAINT "TrialEvent_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE UNIQUE INDEX "Plan_stripePriceId_key" ON "Plan"("stripePriceId");
CREATE UNIQUE INDEX "Plan_stripeAnnualPriceId_key" ON "Plan"("stripeAnnualPriceId");
CREATE UNIQUE INDEX "Invoice_stripeInvoiceId_key" ON "Invoice"("stripeInvoiceId");

GRANT SELECT, INSERT, UPDATE, DELETE ON "TrialEvent" TO guudle_app;
ALTER TABLE "TrialEvent" ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_trial_event ON "TrialEvent"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));

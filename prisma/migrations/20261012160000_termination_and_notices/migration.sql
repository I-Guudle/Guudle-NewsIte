ALTER TABLE "BillingPolicy" ADD COLUMN "financialRetentionYears" INTEGER NOT NULL DEFAULT 7;
ALTER TABLE "BillingPolicy" ADD COLUMN "customerDeletionAllowed" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "TerminationRequest" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'REQUESTED',
  "reason" TEXT NOT NULL,
  "effectiveAt" TIMESTAMP(3),
  "noticeIssuedAt" TIMESTAMP(3),
  "requestedById" TEXT,
  "policyVersion" TEXT NOT NULL DEFAULT '1',
  "contractsReviewed" BOOLEAN NOT NULL DEFAULT false,
  "invoicesReviewed" BOOLEAN NOT NULL DEFAULT false,
  "projectsReviewed" BOOLEAN NOT NULL DEFAULT false,
  "deliverablesReviewed" BOOLEAN NOT NULL DEFAULT false,
  "subscriptionsReviewed" BOOLEAN NOT NULL DEFAULT false,
  "retentionReviewed" BOOLEAN NOT NULL DEFAULT false,
  "dependenciesReviewed" BOOLEAN NOT NULL DEFAULT false,
  "completedAt" TIMESTAMP(3),
  "retentionAppliedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TerminationRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TerminationApproval" (
  "id" TEXT NOT NULL,
  "terminationRequestId" TEXT NOT NULL,
  "approverId" TEXT NOT NULL,
  "decision" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TerminationApproval_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DataExportRequest" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "terminationRequestId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'REQUESTED',
  "note" TEXT NOT NULL,
  "requestedById" TEXT,
  "fulfilledAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DataExportRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AccountLifecycleEvent" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "subscriptionId" TEXT,
  "invoiceId" TEXT,
  "actorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AccountLifecycleEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "NotificationDelivery" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT,
  "kind" TEXT NOT NULL,
  "channel" TEXT NOT NULL,
  "dedupeKey" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'RECORDED',
  "referenceType" TEXT,
  "referenceId" TEXT,
  "attemptCount" INTEGER NOT NULL DEFAULT 1,
  "detail" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "NotificationDelivery_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TerminationApproval_terminationRequestId_approverId_key" ON "TerminationApproval"("terminationRequestId", "approverId");
CREATE UNIQUE INDEX "NotificationDelivery_dedupeKey_key" ON "NotificationDelivery"("dedupeKey");
CREATE INDEX "TerminationRequest_organizationId_status_idx" ON "TerminationRequest"("organizationId", "status");
CREATE INDEX "TerminationApproval_terminationRequestId_idx" ON "TerminationApproval"("terminationRequestId");
CREATE INDEX "DataExportRequest_organizationId_status_idx" ON "DataExportRequest"("organizationId", "status");
CREATE INDEX "AccountLifecycleEvent_organizationId_createdAt_idx" ON "AccountLifecycleEvent"("organizationId", "createdAt");
CREATE INDEX "AccountLifecycleEvent_kind_createdAt_idx" ON "AccountLifecycleEvent"("kind", "createdAt");
CREATE INDEX "NotificationDelivery_organizationId_createdAt_idx" ON "NotificationDelivery"("organizationId", "createdAt");
CREATE INDEX "NotificationDelivery_status_kind_idx" ON "NotificationDelivery"("status", "kind");

ALTER TABLE "TerminationRequest" ADD CONSTRAINT "TerminationRequest_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TerminationRequest" ADD CONSTRAINT "TerminationRequest_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "TerminationApproval" ADD CONSTRAINT "TerminationApproval_terminationRequestId_fkey" FOREIGN KEY ("terminationRequestId") REFERENCES "TerminationRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TerminationApproval" ADD CONSTRAINT "TerminationApproval_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DataExportRequest" ADD CONSTRAINT "DataExportRequest_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DataExportRequest" ADD CONSTRAINT "DataExportRequest_terminationRequestId_fkey" FOREIGN KEY ("terminationRequestId") REFERENCES "TerminationRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AccountLifecycleEvent" ADD CONSTRAINT "AccountLifecycleEvent_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "NotificationDelivery" ADD CONSTRAINT "NotificationDelivery_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

GRANT SELECT, INSERT, UPDATE, DELETE ON "TerminationRequest", "TerminationApproval", "DataExportRequest", "AccountLifecycleEvent", "NotificationDelivery" TO guudle_app;

ALTER TABLE "TerminationRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TerminationApproval" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DataExportRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AccountLifecycleEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "NotificationDelivery" ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_termination_request ON "TerminationRequest"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_termination_approval ON "TerminationApproval"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR EXISTS (
    SELECT 1 FROM "TerminationRequest" request WHERE request."id" = "terminationRequestId" AND request."organizationId" = current_setting('app.tenant_id', true)
  ))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform');
CREATE POLICY tenant_data_export ON "DataExportRequest"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_lifecycle_event ON "AccountLifecycleEvent"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_notification_delivery ON "NotificationDelivery"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));

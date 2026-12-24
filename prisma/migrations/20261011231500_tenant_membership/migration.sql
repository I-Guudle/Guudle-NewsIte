CREATE TYPE "MembershipRole" AS ENUM ('OWNER', 'ADMIN', 'MEMBER', 'BILLING', 'VIEWER');
CREATE TYPE "MembershipStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

CREATE TABLE "OrganizationMembership" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "MembershipRole" NOT NULL,
    "status" "MembershipStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OrganizationMembership_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OrganizationSetting" (
    "organizationId" TEXT NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'Europe/London',
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "invoicePrefix" TEXT NOT NULL DEFAULT 'INV',
    "customDomain" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "OrganizationSetting_pkey" PRIMARY KEY ("organizationId")
);

CREATE UNIQUE INDEX "OrganizationMembership_organizationId_userId_key" ON "OrganizationMembership"("organizationId", "userId");
CREATE INDEX "OrganizationMembership_userId_status_idx" ON "OrganizationMembership"("userId", "status");
CREATE UNIQUE INDEX "OrganizationSetting_customDomain_key" ON "OrganizationSetting"("customDomain");

ALTER TABLE "OrganizationMembership" ADD CONSTRAINT "OrganizationMembership_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "OrganizationMembership" ADD CONSTRAINT "OrganizationMembership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrganizationSetting" ADD CONSTRAINT "OrganizationSetting_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "OrganizationMembership" ("id", "organizationId", "userId", "role", "status", "createdAt")
SELECT gen_random_uuid()::text, u."organizationId", u.id,
  CASE
    WHEN u.role = 'SUPER_ADMIN' THEN 'OWNER'::"MembershipRole"
    WHEN u.role = 'ADMIN' THEN 'ADMIN'::"MembershipRole"
    WHEN u.role = 'STAFF' THEN 'MEMBER'::"MembershipRole"
    ELSE 'OWNER'::"MembershipRole"
  END,
  'ACTIVE'::"MembershipStatus",
  CURRENT_TIMESTAMP
FROM "User" u;

INSERT INTO "OrganizationSetting" ("organizationId", "timezone", "currency", "invoicePrefix", "updatedAt")
SELECT o.id, 'Europe/London', 'usd', 'INV', CURRENT_TIMESTAMP FROM "Organization" o;

ALTER TABLE "Task" ADD COLUMN "organizationId" TEXT;
UPDATE "Task" AS t SET "organizationId" = p."organizationId" FROM "Project" AS p WHERE p.id = t."projectId";
ALTER TABLE "Task" ALTER COLUMN "organizationId" SET NOT NULL;
ALTER TABLE "Task" ADD CONSTRAINT "Task_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Task_organizationId_status_idx" ON "Task"("organizationId", "status");

CREATE OR REPLACE FUNCTION task_organization_matches_project() RETURNS trigger AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM "Project" p WHERE p.id = NEW."projectId" AND p."organizationId" = NEW."organizationId"
  ) THEN
    RAISE EXCEPTION 'Task organization does not match its project';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER task_organization_matches_project
BEFORE INSERT OR UPDATE OF "projectId", "organizationId" ON "Task"
FOR EACH ROW EXECUTE FUNCTION task_organization_matches_project();

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'guudle_app') THEN
    CREATE ROLE guudle_app NOLOGIN;
  END IF;
END $$;

GRANT USAGE ON SCHEMA public TO guudle_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO guudle_app;
GRANT guudle_app TO CURRENT_USER;

ALTER TABLE "Project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Task" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Document" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Subscription" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Invoice" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_project ON "Project"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_task ON "Task"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_document ON "Document"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_subscription ON "Subscription"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_invoice ON "Invoice"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));
CREATE POLICY tenant_payment ON "Payment"
  USING (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true))
  WITH CHECK (current_setting('app.tenant_scope', true) = 'platform' OR "organizationId" = current_setting('app.tenant_id', true));

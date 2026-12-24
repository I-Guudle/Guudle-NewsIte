CREATE TYPE "AccessRole" AS ENUM (
  'SUPER_ADMIN',
  'SYSTEM_ADMINISTRATOR',
  'OPERATIONS_MANAGER',
  'PROJECT_MANAGER',
  'FINANCE_MANAGER',
  'FINANCE_STAFF',
  'SALES_MANAGER',
  'SUPPORT_AGENT',
  'DELIVERY_STAFF',
  'CLIENT_OWNER',
  'CLIENT_ADMIN',
  'CLIENT_PROJECT_MEMBER',
  'CLIENT_FINANCE',
  'AUDITOR'
);

ALTER TABLE "User" ADD COLUMN "accessRole" "AccessRole";
UPDATE "User" SET "accessRole" = CASE
  WHEN "role" = 'SUPER_ADMIN' THEN 'SUPER_ADMIN'::"AccessRole"
  WHEN "role" = 'ADMIN' THEN 'SYSTEM_ADMINISTRATOR'::"AccessRole"
  WHEN "role" = 'STAFF' THEN 'DELIVERY_STAFF'::"AccessRole"
  ELSE 'CLIENT_OWNER'::"AccessRole"
END;
ALTER TABLE "User" ALTER COLUMN "accessRole" SET NOT NULL;

ALTER TABLE "Invitation" ADD COLUMN "name" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Invitation" ADD COLUMN "accessRole" "AccessRole" NOT NULL DEFAULT 'CLIENT_PROJECT_MEMBER';

CREATE TABLE "MfaFactor" (
  "userId" TEXT NOT NULL,
  "secretCipher" TEXT NOT NULL,
  "confirmed" BOOLEAN NOT NULL DEFAULT false,
  "enabledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MfaFactor_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE "LoginEvent" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "email" TEXT NOT NULL,
  "success" BOOLEAN NOT NULL,
  "ip" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LoginEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LoginEvent_email_createdAt_idx" ON "LoginEvent"("email", "createdAt");

ALTER TABLE "MfaFactor" ADD CONSTRAINT "MfaFactor_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LoginEvent" ADD CONSTRAINT "LoginEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "PaymentWebhookEvent" ADD COLUMN "detail" TEXT;

INSERT INTO "Role" ("id", "key", "name", "createdAt") VALUES
('role_system_administrator', 'SYSTEM_ADMINISTRATOR', 'System administrator', CURRENT_TIMESTAMP),
('role_operations_manager', 'OPERATIONS_MANAGER', 'Operations manager', CURRENT_TIMESTAMP),
('role_project_manager', 'PROJECT_MANAGER', 'Project manager', CURRENT_TIMESTAMP),
('role_finance_manager', 'FINANCE_MANAGER', 'Finance manager', CURRENT_TIMESTAMP),
('role_finance_staff', 'FINANCE_STAFF', 'Finance staff', CURRENT_TIMESTAMP),
('role_sales_manager', 'SALES_MANAGER', 'Sales manager', CURRENT_TIMESTAMP),
('role_support_agent', 'SUPPORT_AGENT', 'Support agent', CURRENT_TIMESTAMP),
('role_delivery_staff', 'DELIVERY_STAFF', 'Developer or delivery staff', CURRENT_TIMESTAMP),
('role_client_owner', 'CLIENT_OWNER', 'Client organization owner', CURRENT_TIMESTAMP),
('role_client_admin', 'CLIENT_ADMIN', 'Client organization administrator', CURRENT_TIMESTAMP),
('role_client_project_member', 'CLIENT_PROJECT_MEMBER', 'Client project member', CURRENT_TIMESTAMP),
('role_client_finance', 'CLIENT_FINANCE', 'Client finance user', CURRENT_TIMESTAMP),
('role_auditor', 'AUDITOR', 'Read-only auditor', CURRENT_TIMESTAMP)
ON CONFLICT ("key") WHERE "organizationId" IS NULL DO NOTHING;

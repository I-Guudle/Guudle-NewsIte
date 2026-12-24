CREATE TYPE "CommercialApproach" AS ENUM ('SUBSCRIPTION', 'USAGE', 'CUSTOM');

CREATE TABLE "SolutionOffering" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "approach" "CommercialApproach" NOT NULL,
    "href" TEXT NOT NULL,
    "features" TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "planSlug" TEXT,
    "allowance" INTEGER,
    "allowanceUnit" TEXT,
    "overageAmount" DECIMAL(12,4),
    "currency" TEXT NOT NULL DEFAULT 'gbp',
    "billingRule" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SolutionOffering_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SolutionOffering_slug_key" ON "SolutionOffering"("slug");
CREATE INDEX "SolutionOffering_published_sortOrder_idx" ON "SolutionOffering"("published", "sortOrder");

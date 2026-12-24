import { NextResponse } from "next/server";
import { listPlans } from "@/features/subscriptions/queries";
import { SOLUTION_OFFERINGS } from "@/lib/pricing/offerings";
import { presentOffering, presentPlan } from "@/lib/pricing/public-catalog";
import { moneyToCents } from "@/lib/permissions";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

function publishedCents(value: string) {
  const negative = value.trim().startsWith("-");
  const unsigned = value.trim().replace("-", "");
  const [whole, fraction = ""] = unsigned.split(".");
  return moneyToCents(`${negative ? "-" : ""}${whole}.${fraction.slice(0, 2).padEnd(2, "0")}`);
}

export async function GET() {
  try {
    const plans = await listPlans();
    let offerings = SOLUTION_OFFERINGS.map((item) => presentOffering({
      ...item,
      planSlug: item.planSlug,
      allowance: null,
      allowanceUnit: null,
      overageCents: null,
      currency: "gbp",
    }));
    try {
      const rows = await db.solutionOffering.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
      if (rows.length) {
        offerings = rows.map((row) => presentOffering({
          slug: row.slug,
          name: row.name,
          summary: row.summary,
          approach: row.approach,
          href: row.href,
          features: row.features,
          sortOrder: row.sortOrder,
          planSlug: row.planSlug,
          allowance: row.allowance,
          allowanceUnit: row.allowanceUnit,
          overageCents: row.overageAmount == null ? null : publishedCents(row.overageAmount.toString()),
          currency: row.currency,
          billingRule: row.billingRule,
        }));
      }
    } catch {
      offerings = SOLUTION_OFFERINGS.map((item) => presentOffering({
        ...item,
        planSlug: item.planSlug,
        allowance: null,
        allowanceUnit: null,
        overageCents: null,
        currency: "gbp",
      }));
    }
    return NextResponse.json({
      plans: plans.map((plan) => presentPlan({
        slug: plan.slug,
        name: plan.name,
        description: plan.description,
        currency: plan.currency,
        monthlyCents: moneyToCents(plan.priceMonthly.toString()),
        annualCents: plan.priceAnnual ? moneyToCents(plan.priceAnnual.toString()) : null,
        features: plan.features,
        entitlements: plan.entitlements,
        trialDays: plan.trialDays,
        seatLimit: plan.seatLimit,
        storageMb: plan.storageMb,
        supportLevel: plan.supportLevel,
        usageNotes: plan.usageNotes,
        cancellationPolicy: plan.cancellationPolicy,
        setupCents: plan.setupFee ? moneyToCents(plan.setupFee.toString()) : null,
        stripePriceId: plan.stripePriceId,
        stripeAnnualPriceId: plan.stripeAnnualPriceId,
      })),
      offerings,
    });
  } catch {
    return NextResponse.json({ plans: [], offerings: [], error: "pricing-unavailable" }, { status: 503 });
  }
}

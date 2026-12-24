import { annualSavingsCents } from "@/lib/billing/commercial";

export type PublicPlanInput = {
  slug: string;
  name: string;
  description: string;
  currency: string;
  monthlyCents: number;
  annualCents: number | null;
  features: readonly string[];
  entitlements: readonly string[];
  trialDays: number;
  seatLimit: number | null;
  storageMb: number | null;
  supportLevel: string | null;
  usageNotes: string | null;
  cancellationPolicy: string | null;
  setupCents: number | null;
  stripePriceId: string | null;
  stripeAnnualPriceId: string | null;
};

export type PublicOfferingInput = {
  slug: string;
  name: string;
  summary: string;
  approach: "SUBSCRIPTION" | "USAGE" | "CUSTOM";
  href: string;
  features: readonly string[];
  sortOrder: number;
  planSlug: string | null;
  allowance: number | null;
  allowanceUnit: string | null;
  overageCents: number | null;
  currency: string;
  billingRule: string | null;
};

export function presentPlan(plan: PublicPlanInput) {
  const currency = plan.currency.toUpperCase();
  return {
    slug: plan.slug,
    name: plan.name,
    description: plan.description,
    currency,
    monthlyCents: plan.monthlyCents,
    annualCents: plan.annualCents,
    savingsCents: annualSavingsCents(plan.monthlyCents, plan.annualCents),
    features: plan.features,
    entitlements: plan.entitlements,
    trialDays: plan.trialDays > 0 ? plan.trialDays : 0,
    seatLimit: plan.seatLimit,
    storageMb: plan.storageMb,
    supportLevel: plan.supportLevel,
    usageNotes: plan.usageNotes,
    cancellationPolicy: plan.cancellationPolicy,
    setupCents: plan.setupCents,
    checkoutMonthly: Boolean(plan.stripePriceId),
    checkoutAnnual: Boolean(plan.stripeAnnualPriceId),
    contactSales: plan.slug === "enterprise",
  };
}

export function presentOffering(offering: PublicOfferingInput) {
  const allowance = offering.approach === "USAGE" && offering.allowance != null && offering.allowanceUnit
    ? `${offering.allowance} ${offering.allowanceUnit}`
    : null;
  const overageCents = offering.approach === "USAGE" && offering.overageCents != null && offering.overageCents >= 0
    ? offering.overageCents
    : null;
  return {
    slug: offering.slug,
    name: offering.name,
    summary: offering.summary,
    approach: offering.approach,
    href: offering.href,
    features: offering.features,
    sortOrder: offering.sortOrder,
    planSlug: offering.planSlug,
    allowance,
    overageCents,
    currency: offering.currency.toUpperCase(),
    billingRule: offering.billingRule,
  };
}

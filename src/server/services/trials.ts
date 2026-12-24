import "server-only";
import { db } from "@/lib/db";
import { trialEndsAt } from "@/lib/catalog/modules";
import { trialEligibility, trialFeatureAccess } from "@/lib/billing/trial-policy";
import { getStripe, stripeStatus } from "@/lib/stripe";
import { queueNotice } from "@/server/services/notices";
import { audit } from "@/server/services/accounts";
import { recordTrialEvent } from "@/server/services/trial-events";
import { allows } from "@/lib/permissions/access-role";

const HOUR = 60 * 60 * 1000;

export async function applicationAccess(organizationId: string, entitlementKey: string) {
  const subscription = await db.subscription.findFirst({
    where: { organizationId, status: { in: ["TRIALING", "ACTIVE", "PAST_DUE"] } },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });
  const suspended = subscription
    ? await db.serviceSuspension.findFirst({
        where: { status: "ACTIVE", OR: [{ subscriptionId: subscription.id }, { organizationId, scope: "ORGANIZATION" }] },
      })
    : null;
  const access = trialFeatureAccess({
    status: subscription?.status ?? null,
    trialEndsAt: subscription?.trialEndsAt ?? null,
    entitlements: subscription?.plan.entitlements ?? [],
    entitlementKey,
    now: new Date(),
    suspended: Boolean(suspended),
  });
  if (!access.allowed || !subscription) return { allowed: false as const, reason: access.allowed ? "Choose a plan to open this application." : access.reason };
  return { allowed: true as const, subscription };
}

export async function startApplicationTrial(actor: { id: string; organizationId: string; email: string; role: string }, slug: string) {
  const application = await db.catalogueApplication.findFirst({ where: { slug, status: "PUBLISHED" } });
  const email = actor.email.toLowerCase();
  const prior = application ? await db.trialGrant.findFirst({ where: { email, applicationId: application.id } }) : null;
  const existing = await db.subscription.findFirst({
    where: { organizationId: actor.organizationId, status: { in: ["TRIALING", "ACTIVE", "PAST_DUE"] } },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });
  const plans = await db.plan.findMany({ where: { visibility: "PUBLISHED", trialDays: { gt: 0 } }, orderBy: { priceMonthly: "asc" } });
  const plan = application ? plans.find((item) => item.entitlements.includes(application.entitlementKey)) : undefined;
  const decision = trialEligibility({
    role: actor.role,
    published: Boolean(application),
    trialAvailable: Boolean(application?.trialAvailable),
    priorGrant: Boolean(prior),
    hasSubscription: Boolean(existing),
    alreadyEntitled: Boolean(application && existing?.plan.entitlements.includes(application.entitlementKey)),
    planFound: Boolean(plan),
  });
  if (!decision.ok) throw new Error(decision.reason);
  if (!application || !plan) throw new Error("That application is not open for a trial");
  if (decision.reason === "included") return { destination: `/portal/applications/${application.slug}` };
  const startedAt = new Date();
  const endsAt = trialEndsAt(startedAt, plan.trialDays);
  const subscription = await db.subscription.create({
    data: {
      organizationId: actor.organizationId,
      planId: plan.id,
      status: "TRIALING",
      billingInterval: "MONTHLY",
      currentPeriodEnd: endsAt,
      trialStartedAt: startedAt,
      trialEndsAt: endsAt,
      items: { create: { planId: plan.id, quantity: 1, unitAmount: plan.priceMonthly } },
    },
  });
  const covered = await db.catalogueApplication.findMany({ where: { entitlementKey: { in: plan.entitlements }, status: "PUBLISHED" } });
  await db.trialGrant.createMany({
    data: covered.map((item) => ({
      organizationId: actor.organizationId,
      applicationId: item.id,
      subscriptionId: subscription.id,
      email,
      startedAt,
      endsAt,
    })),
    skipDuplicates: true,
  });
  await recordTrialEvent(db, { organizationId: actor.organizationId, subscriptionId: subscription.id, kind: "STARTED", detail: application.slug });
  await queueNotice({
    organizationId: actor.organizationId,
    kind: "TRIAL_STARTED",
    referenceType: "Subscription",
    referenceId: subscription.id,
    period: "started",
    title: `${application.name} trial started`,
    body: `The trial runs for ${plan.trialDays} days, measured as ${plan.trialDays * 24} hours from the server timestamp. No payment method is required.`,
    href: `/portal/applications/${application.slug}`,
  });
  await audit(actor.id, "trial.start", "Subscription", subscription.id, { application: application.slug, endsAt: endsAt.toISOString() });
  return { destination: `/portal/applications/${application.slug}` };
}

export async function convertTrial(actor: { id: string; organizationId: string; role: string }, planSlug: string, interval: "MONTHLY" | "ANNUAL") {
  if (actor.role !== "CLIENT") throw new Error("Only the client workspace can upgrade this trial");
  const plan = await db.plan.findFirst({ where: { slug: planSlug, visibility: "PUBLISHED" } });
  if (!plan) throw new Error("That plan is not published");
  const priceId = interval === "ANNUAL" ? plan.stripeAnnualPriceId : plan.stripePriceId;
  if (interval === "ANNUAL" && !plan.priceAnnual) throw new Error("This plan has no yearly price");
  const subscription = await db.subscription.findFirst({
    where: { organizationId: actor.organizationId, trialStartedAt: { not: null } },
    orderBy: { createdAt: "desc" },
  });
  if (!subscription) throw new Error("Only a trial subscription can be upgraded here");
  if (subscription.status === "ACTIVE" || subscription.convertedAt) throw new Error("This trial is already converted");
  const stripe = getStripe();
  if (!stripe || !stripeStatus().webhooks || !priceId) {
    throw new Error("Trial conversion stays pending until this plan has a Stripe price id and Stripe webhooks are configured. The trial subscription was not changed.");
  }
  const origin = process.env.APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    success_url: `${origin}/portal/subscriptions?notice=${encodeURIComponent("Stripe accepted checkout. The trial converts after the verified webhook arrives.")}`,
    cancel_url: `${origin}/portal/upgrade?error=${encodeURIComponent("Checkout was cancelled. The trial was not changed.")}`,
    metadata: {
      organizationId: actor.organizationId,
      planId: plan.id,
      localSubscriptionId: subscription.id,
      interval,
      purpose: "trial_conversion",
    },
    subscription_data: {
      metadata: {
        organizationId: actor.organizationId,
        planId: plan.id,
        localSubscriptionId: subscription.id,
        interval,
        purpose: "trial_conversion",
      },
    },
    line_items: [{ price: priceId, quantity: 1 }],
  });
  if (!session.url?.startsWith("https://")) throw new Error("Stripe did not return a secure checkout URL");
  await audit(actor.id, "trial.convert_checkout", "Subscription", subscription.id, { planSlug, interval });
  return { checkoutUrl: session.url };
}

export async function runTrialLifecycle() {
  const now = new Date();
  const trials = await db.subscription.findMany({
    where: { status: "TRIALING", trialEndsAt: { not: null } },
    include: { organization: true },
  });
  let expired = 0;
  for (const trial of trials) {
    if (!trial.trialEndsAt) continue;
    const remaining = trial.trialEndsAt.getTime() - now.getTime();
    const kind = remaining <= 0
      ? "TRIAL_EXPIRED"
      : remaining <= 24 * HOUR
        ? "TRIAL_EXPIRES_TODAY"
        : remaining <= 48 * HOUR
          ? "TRIAL_ONE_DAY"
          : remaining <= 72 * HOUR
            ? "TRIAL_THREE_DAYS"
            : null;
    if (kind) {
      await queueNotice({
        organizationId: trial.organizationId,
        kind,
        referenceType: "Subscription",
        referenceId: trial.id,
        period: kind,
        title: kind.replaceAll("_", " "),
        body: remaining <= 0
          ? "The trial has ended. Records stay in the workspace. Upgrade to restore paid applications."
          : "The trial end time is stored in the database. Upgrade before it ends if you want the paid subscription.",
        href: "/portal/upgrade",
      });
    }
    if (remaining <= 0) {
      await db.$transaction(async (tx) => {
        await tx.subscription.update({ where: { id: trial.id }, data: { status: "CANCELED", canceledAt: now } });
        await recordTrialEvent(tx, { organizationId: trial.organizationId, subscriptionId: trial.id, kind: "EXPIRED", detail: trial.trialEndsAt?.toISOString() });
      });
      await audit(null, "trial.expire", "Subscription", trial.id, { endsAt: trial.trialEndsAt.toISOString() });
      expired += 1;
    }
  }
  return { checked: trials.length, expired };
}

export async function saveCatalogueSettings(actor: { id: string; accessRole?: Parameters<typeof allows>[0] }, input: {
  id: string;
  features: string;
  trialDays: number;
  trialAvailable: boolean;
  demoAvailable: boolean;
  demoAccess: "PUBLIC" | "SIGNED_IN" | "DISABLED";
  featured: boolean;
  maintenance: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}) {
  if (!actor.accessRole || !allows(actor.accessRole, "settings.manage")) throw new Error("You do not have permission to change the catalogue");
  const application = await db.catalogueApplication.findUnique({ where: { id: input.id } });
  if (!application) throw new Error("Application not found");
  const { resolveDemo } = await import("@/lib/catalog/demo-registry");
  const entry = resolveDemo(application.slug);
  if (!entry) throw new Error("This application has no internal demo route");
  if (!Number.isInteger(input.trialDays) || input.trialDays < 1 || input.trialDays > 90) throw new Error("Trial duration must be between 1 and 90 days");
  await db.catalogueApplication.update({
    where: { id: application.id },
    data: {
      features: input.features.split("\n").map((line) => line.trim()).filter(Boolean),
      trialDays: input.trialDays,
      trialAvailable: input.trialAvailable,
      demoAvailable: input.demoAvailable,
      demoAccess: input.demoAccess,
      featured: input.featured,
      maintenance: input.maintenance,
      status: input.status,
      demoPath: entry.demoPath,
    },
  });
  await audit(actor.id, "catalogue.update", "CatalogueApplication", application.id, { status: input.status, demoAvailable: input.demoAvailable });
}

export async function setCatalogueStatus(actor: { id: string; accessRole?: Parameters<typeof allows>[0] }, id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED") {
  if (!actor.accessRole || !allows(actor.accessRole, "settings.manage")) throw new Error("You do not have permission to change the catalogue");
  await db.catalogueApplication.update({ where: { id }, data: { status } });
  await audit(actor.id, "catalogue.status", "CatalogueApplication", id, { status });
}

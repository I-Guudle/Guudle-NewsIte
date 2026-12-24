export type TrialSubscriptionStatus = "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "INCOMPLETE";

export function trialEligibility(input: {
  role: string;
  published: boolean;
  trialAvailable: boolean;
  priorGrant: boolean;
  hasSubscription: boolean;
  alreadyEntitled: boolean;
  planFound: boolean;
}) {
  if (input.role !== "CLIENT") return { ok: false as const, reason: "Sign in with a client account to start a trial" };
  if (!input.published || !input.trialAvailable) return { ok: false as const, reason: "That application is not open for a trial" };
  if (input.alreadyEntitled) return { ok: true as const, reason: "included" as const };
  if (input.priorGrant) return { ok: false as const, reason: "This email has already used the trial for this application" };
  if (input.hasSubscription) return { ok: false as const, reason: "This workspace already has a subscription. Upgrade that subscription instead of starting a second one." };
  if (!input.planFound) return { ok: false as const, reason: "No published plan includes a trial for this application" };
  return { ok: true as const, reason: "start" as const };
}

export function trialFeatureAccess(input: {
  status: TrialSubscriptionStatus | null;
  trialEndsAt: Date | null;
  entitlements: string[];
  entitlementKey: string;
  now: Date;
  suspended: boolean;
}) {
  if (!input.status || input.status === "CANCELED" || input.status === "INCOMPLETE") {
    return { allowed: false as const, reason: "Choose a plan to open this application." };
  }
  if (input.status === "TRIALING" && input.trialEndsAt && input.trialEndsAt.getTime() <= input.now.getTime()) {
    return { allowed: false as const, reason: "The trial has ended. Upgrade to restore this application." };
  }
  if (input.suspended) return { allowed: false as const, reason: "This subscription is suspended. Billing and support stay available." };
  if (!input.entitlements.includes(input.entitlementKey)) {
    return { allowed: false as const, reason: "The current plan does not include this application." };
  }
  return { allowed: true as const };
}

export function conversionTarget(
  existing: { status: string; stripeSubscriptionId: string | null } | null,
  incomingStripeSubscriptionId: string,
) {
  if (!existing) return "create" as const;
  if (existing.stripeSubscriptionId === incomingStripeSubscriptionId && (existing.status === "ACTIVE" || existing.status === "PAST_DUE")) {
    return "already-processed" as const;
  }
  if (existing.status === "ACTIVE" && existing.stripeSubscriptionId && existing.stripeSubscriptionId !== incomingStripeSubscriptionId) {
    return "reject-duplicate" as const;
  }
  return "update" as const;
}

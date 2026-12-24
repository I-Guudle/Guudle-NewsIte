import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { annualSavingsCents } from "@/lib/billing/commercial";
import { conversionTarget, trialEligibility, trialFeatureAccess } from "@/lib/billing/trial-policy";
import { allows } from "@/lib/permissions/access-role";
import { interpretCheckout } from "@/lib/permissions";
import { demoGate, demoRegistry, resolveDemo } from "../../demos/registry";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return full.endsWith(".ts") || full.endsWith(".tsx") ? [full] : [];
  });
}

describe("pricing, demos, trials, and conversion guards", () => {
  it("calculates annual savings only when the yearly price is lower", () => {
    expect(annualSavingsCents(4900, 49000)).toBe(9800);
    expect(annualSavingsCents(8900, 89000)).toBe(17800);
    expect(annualSavingsCents(24900, 249000)).toBe(49800);
    expect(annualSavingsCents(4900, 58800)).toBeNull();
  });

  it("resolves all eleven demo routes and blocks disabled demos", () => {
    expect(Object.keys(demoRegistry)).toEqual([
      "crm",
      "sales",
      "project-management",
      "task-management",
      "time-tracking",
      "estimates",
      "proposals",
      "invoicing",
      "payments",
      "automation",
      "client-collaboration",
    ]);
    for (const slug of Object.keys(demoRegistry)) {
      expect(resolveDemo(slug)?.demoPath).toBe(`/applications/${slug}/demo`);
    }
    expect(demoGate({ enabled: false, demoAvailable: true, demoAccess: "PUBLIC", maintenance: false, signedIn: false })).toBe("unavailable");
    expect(demoGate({ enabled: true, demoAvailable: true, demoAccess: "DISABLED", maintenance: false, signedIn: true })).toBe("unavailable");
    expect(demoGate({ enabled: true, demoAvailable: true, demoAccess: "SIGNED_IN", maintenance: false, signedIn: false })).toBe("sign-in");
    expect(demoGate({ enabled: true, demoAvailable: true, demoAccess: "PUBLIC", maintenance: false, signedIn: false })).toBe("open");
  });

  it("keeps duplicate trials and excluded features closed", () => {
    expect(trialEligibility({
      role: "CLIENT",
      published: true,
      trialAvailable: true,
      priorGrant: true,
      hasSubscription: false,
      alreadyEntitled: false,
      planFound: true,
    }).ok).toBe(false);
    const now = new Date("2026-10-12T12:00:00.000Z");
    expect(trialFeatureAccess({
      status: "TRIALING",
      trialEndsAt: new Date("2026-10-20T12:00:00.000Z"),
      entitlements: ["crm", "sales"],
      entitlementKey: "automation",
      now,
      suspended: false,
    }).allowed).toBe(false);
    expect(trialFeatureAccess({
      status: "TRIALING",
      trialEndsAt: new Date("2026-10-11T12:00:00.000Z"),
      entitlements: ["crm"],
      entitlementKey: "crm",
      now,
      suspended: false,
    }).allowed).toBe(false);
  });

  it("converts a trial onto the same subscription and ignores a second Stripe subscription", () => {
    expect(conversionTarget({ status: "TRIALING", stripeSubscriptionId: null }, "sub_1")).toBe("update");
    expect(conversionTarget({ status: "ACTIVE", stripeSubscriptionId: "sub_1" }, "sub_1")).toBe("already-processed");
    expect(conversionTarget({ status: "ACTIVE", stripeSubscriptionId: "sub_1" }, "sub_2")).toBe("reject-duplicate");
    const checkout = interpretCheckout({
      id: "cs_trial",
      mode: "subscription",
      payment_status: "paid",
      amount_total: 4900,
      payment_intent: null,
      customer: "cus_1",
      subscription: "sub_1",
      metadata: { organizationId: "org_1", planId: "plan_1", localSubscriptionId: "local_1", interval: "MONTHLY" },
    });
    expect(checkout).toMatchObject({ kind: "subscription", localSubscriptionId: "local_1", amountCents: 4900, interval: "MONTHLY" });
  });

  it("refuses catalogue and trial-policy changes from a client role", () => {
    expect(allows("CLIENT_OWNER", "settings.manage")).toBe(false);
    expect(allows("SUPER_ADMIN", "settings.manage")).toBe(true);
  });

  it("keeps demo fixtures out of production services", () => {
    const root = path.resolve(__dirname, "../../src/server");
    const offenders = sourceFiles(root).filter((file) => /demos\/|demo-fixtures|fixtures\.ts/.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });
});

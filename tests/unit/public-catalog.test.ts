import { describe, expect, it } from "vitest";
import { SOLUTION_OFFERINGS } from "@/lib/pricing/offerings";
import { presentOffering, presentPlan } from "@/lib/pricing/public-catalog";

const plan = {
  slug: "starter",
  name: "Starter",
  description: "Workspace",
  currency: "gbp",
  monthlyCents: 4900,
  annualCents: 49000,
  features: ["CRM"],
  entitlements: ["crm"],
  trialDays: 7,
  seatLimit: 5,
  storageMb: 1024,
  supportLevel: "Email",
  usageNotes: null,
  cancellationPolicy: "Cancel at period end.",
  setupCents: null,
  stripePriceId: null,
  stripeAnnualPriceId: "price_annual",
};

describe("public pricing catalog", () => {
  it("lists the 14 solution categories without invented usage rates", () => {
    expect(SOLUTION_OFFERINGS).toHaveLength(14);
    const chatbot = presentOffering({
      ...SOLUTION_OFFERINGS.find((item) => item.slug === "ai-chatbots")!,
      planSlug: null,
      allowance: null,
      allowanceUnit: null,
      overageCents: null,
      currency: "gbp",
    });
    expect(chatbot.approach).toBe("USAGE");
    expect(chatbot.allowance).toBeNull();
    expect(chatbot.overageCents).toBeNull();
  });

  it("shows yearly savings only when the published prices support them", () => {
    expect(presentPlan(plan).savingsCents).toBe(9800);
    expect(presentPlan({ ...plan, annualCents: 4900 * 12 }).savingsCents).toBeNull();
    expect(presentPlan({ ...plan, annualCents: null }).savingsCents).toBeNull();
    expect(presentPlan({ ...plan, annualCents: 70000 }).savingsCents).toBeNull();
  });

  it("advertises a trial and checkout only when they are configured", () => {
    const hidden = presentPlan({ ...plan, trialDays: 0 });
    expect(hidden.trialDays).toBe(0);
    expect(hidden.checkoutMonthly).toBe(false);
    expect(hidden.checkoutAnnual).toBe(true);
    const usage = presentOffering({
      ...SOLUTION_OFFERINGS[0],
      planSlug: null,
      allowance: 1000,
      allowanceUnit: "runs",
      overageCents: 25,
      currency: "gbp",
    });
    expect(usage.allowance).toBe("1000 runs");
    expect(usage.overageCents).toBe(25);
  });
});

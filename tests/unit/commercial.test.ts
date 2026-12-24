import { describe, expect, it } from "vitest";
import { annualSavingsCents, canTransitionOpportunity, contractedMonthlyCents, deliveryMayStart } from "@/lib/billing/commercial";
import { accountWatchLabel, daysOverdue, suspensionEligibility } from "@/lib/billing/enforcement";

describe("subscription pricing", () => {
  it("shows annual savings only when the yearly price is lower than twelve monthly payments", () => {
    expect(annualSavingsCents(4900, 49000)).toBe(9800);
    expect(annualSavingsCents(4900, 58800)).toBeNull();
    expect(annualSavingsCents(4900, null)).toBeNull();
  });

  it("keeps a contracted subscription amount when the catalog price changes", () => {
    expect(contractedMonthlyCents({ interval: "MONTHLY", lockedUnitCents: 4900, monthlyCents: 7900, annualCents: null })).toBe(4900);
    expect(contractedMonthlyCents({ interval: "ANNUAL", lockedUnitCents: 49000, monthlyCents: 4900, annualCents: 89000 })).toBe(4083);
    expect(contractedMonthlyCents({ interval: "MONTHLY", lockedUnitCents: null, monthlyCents: 8900, annualCents: 89000 })).toBe(8900);
  });
});

describe("custom work workflow", () => {
  it("moves a request one step at a time and allows rejection", () => {
    expect(canTransitionOpportunity("SUBMITTED", "INITIAL_REVIEW")).toBe(true);
    expect(canTransitionOpportunity("SUBMITTED", "IN_DEVELOPMENT")).toBe(false);
    expect(canTransitionOpportunity("PROPOSAL_SENT", "REJECTED")).toBe(true);
    expect(canTransitionOpportunity("CANCELLED", "APPROVED")).toBe(false);
  });

  it("starts delivery only after both approvals and a paid deposit when one is required", () => {
    expect(deliveryMayStart({ status: "SUBMITTED", clientApproved: true, internalApproved: true, depositCents: 0, depositPaid: false })).toBe(false);
    expect(deliveryMayStart({ status: "APPROVED", clientApproved: true, internalApproved: false, depositCents: 0, depositPaid: false })).toBe(false);
    expect(deliveryMayStart({ status: "APPROVED", clientApproved: true, internalApproved: true, depositCents: 50000, depositPaid: false })).toBe(false);
    expect(deliveryMayStart({ status: "CONTRACT_SIGNED", clientApproved: true, internalApproved: true, depositCents: 50000, depositPaid: true })).toBe(true);
  });
});

describe("subscription suspension policy", () => {
  const ready = {
    purpose: "SUBSCRIPTION",
    status: "OVERDUE",
    balanceCents: 1000,
    dueDate: new Date(Date.now() - 10 * 86_400_000),
    now: Date.now(),
    graceDays: 7,
    warningSent: true,
    requireWarning: true,
    eligiblePurposes: ["SUBSCRIPTION"],
    blockedReview: false,
    alreadySuspended: false,
    organizationStatus: "ACTIVE",
  };

  it("does not count a paid or void invoice as overdue", () => {
    expect(daysOverdue(new Date("2020-01-01"), 0, "PAID")).toBe(0);
    expect(daysOverdue(new Date("2020-01-01"), 500, "VOID")).toBe(0);
    expect(daysOverdue(new Date("2020-01-01"), 500, "OVERDUE", new Date("2020-01-03").getTime())).toBe(2);
  });

  it("keeps project invoices and blocked reviews away from subscription suspension", () => {
    expect(suspensionEligibility({ ...ready, purpose: "MILESTONE" }).eligible).toBe(false);
    expect(suspensionEligibility({ ...ready, blockedReview: true }).eligible).toBe(false);
    expect(suspensionEligibility({ ...ready, warningSent: false }).eligible).toBe(false);
    expect(suspensionEligibility({ ...ready, balanceCents: 0 }).eligible).toBe(false);
    expect(suspensionEligibility(ready).eligible).toBe(true);
  });

  it("labels a cancelled subscription without treating the organization as terminated", () => {
    expect(accountWatchLabel({
      organizationStatus: "ACTIVE",
      terminationPending: false,
      suspensionActive: false,
      suspensionScheduled: false,
      overdue: false,
      paymentDue: false,
      trial: false,
      cancelledOnly: true,
    })).toBe("Cancelled Subscription");
  });
});

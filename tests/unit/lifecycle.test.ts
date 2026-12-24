import { describe, expect, it } from "vitest";
import { daysOverdue, suspensionEligibility } from "@/lib/billing/enforcement";
import {
  nextTerminationStage,
  notificationDedupeKey,
  reactivationDecision,
  reminderKind,
  retentionPlan,
  serviceAccessBlocked,
  terminationReadyForCompletion,
} from "@/lib/billing/lifecycle";
import { allows } from "@/lib/permissions/access-role";
import { homeTenant } from "@/server/tenancy/policy";

const ready = {
  contractsReviewed: true,
  invoicesReviewed: true,
  projectsReviewed: true,
  deliverablesReviewed: true,
  subscriptionsReviewed: true,
  exportReady: true,
  retentionReviewed: true,
  noticeSatisfied: true,
  disputesClear: true,
  dependenciesReviewed: true,
  approvalFromOtherAdmin: true,
  effectiveDateReached: true,
  organizationNameConfirmed: true,
};

describe("termination workflow", () => {
  it("moves one stage at a time and keeps completion separate from suspension", () => {
    expect(nextTerminationStage("REQUESTED")).toBe("ELIGIBILITY_REVIEW");
    expect(nextTerminationStage("FINAL_CHECKS")).toBe("COMPLETED");
    expect(nextTerminationStage("RETENTION_APPLIED")).toBeNull();
  });

  it("blocks completion until contracts, export, notice, and a second approval are recorded", () => {
    expect(terminationReadyForCompletion(ready).ready).toBe(true);
    expect(terminationReadyForCompletion({ ...ready, exportReady: false }).blockers[0]).toMatch(/export/);
    expect(terminationReadyForCompletion({ ...ready, disputesClear: false }).ready).toBe(false);
    expect(terminationReadyForCompletion({ ...ready, approvalFromOtherAdmin: false }).ready).toBe(false);
  });

  it("retains financial records when an account is terminated", () => {
    const plan = retentionPlan({ customerDeletionAllowed: true });
    expect(plan.deleteCustomerData).toBe(false);
    expect(plan.deleteFinancialRecords).toBe(false);
    expect(plan.retain).toContain("invoices");
    expect(plan.retain).toContain("audit");
  });

  it("closes a terminated workspace", () => {
    expect(() => homeTenant({
      organizationId: "northline",
      role: "OWNER",
      status: "ACTIVE",
      organizationType: "CLIENT",
      organizationStatus: "TERMINATED",
    })).toThrow(/closed/);
  });
});

describe("reactivation and suspension scope", () => {
  it("restores access only when the verified payment clears every qualifying balance", () => {
    expect(reactivationDecision({ paymentVerified: true, linkedBalanceCents: 0, otherQualifyingBalanceCents: 0, serviceStillActive: true }).restore).toBe(true);
    expect(reactivationDecision({ paymentVerified: false, linkedBalanceCents: 0, otherQualifyingBalanceCents: 0, serviceStillActive: true }).restore).toBe(false);
    expect(reactivationDecision({ paymentVerified: true, linkedBalanceCents: 0, otherQualifyingBalanceCents: 2500, serviceStillActive: true }).reason).toMatch(/Another qualifying/);
  });

  it("keeps an unrelated subscription available", () => {
    const suspensions = [{ subscriptionId: "hosting", scope: "SUBSCRIPTION", status: "ACTIVE" }];
    expect(serviceAccessBlocked(suspensions, "hosting")).toBe(true);
    expect(serviceAccessBlocked(suspensions, "workspace")).toBe(false);
  });

  it("does not suspend a disputed invoice or count a paid invoice as overdue", () => {
    expect(daysOverdue(new Date("2020-01-01"), 0, "PAID")).toBe(0);
    expect(suspensionEligibility({
      purpose: "SUBSCRIPTION",
      status: "OVERDUE",
      balanceCents: 1000,
      dueDate: new Date(Date.now() - 10 * 86_400_000),
      now: Date.now(),
      graceDays: 7,
      warningSent: true,
      requireWarning: true,
      eligiblePurposes: ["SUBSCRIPTION"],
      blockedReview: true,
      alreadySuspended: false,
      organizationStatus: "ACTIVE",
    }).eligible).toBe(false);
  });
});

describe("notification jobs", () => {
  it("uses one dedupe key so a retried job does not create a second reminder", () => {
    expect(notificationDedupeKey("PAYMENT_OVERDUE", "inv-1", "2026-10-12")).toBe(notificationDedupeKey("PAYMENT_OVERDUE", "inv-1", "2026-10-12"));
  });

  it("selects a final warning inside the grace window and ignores a paid invoice", () => {
    const due = new Date(Date.now() - 6 * 86_400_000);
    expect(reminderKind({ due, now: Date.now(), balanceCents: 1000, status: "ISSUED", reminderDaysBefore: 3, graceDays: 7, warningDays: 2 })).toBe("FINAL_SUSPENSION_WARNING");
    expect(reminderKind({ due, now: Date.now(), balanceCents: 0, status: "PAID", reminderDaysBefore: 3, graceDays: 7, warningDays: 2 })).toBeNull();
  });
});

describe("role separation", () => {
  it("does not let finance staff terminate an organization", () => {
    expect(allows("FINANCE_STAFF", "accounts.terminate")).toBe(false);
    expect(allows("SUPER_ADMIN", "accounts.terminate")).toBe(true);
    expect(allows("FINANCE_MANAGER", "accounts.suspend")).toBe(true);
  });
});

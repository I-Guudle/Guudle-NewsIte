import { describe, expect, it } from "vitest";
import { parseListQuery } from "@/lib/api/list-query";
import { safeAppPath } from "@/lib/security/redirect";
import { assertCanAssign, canViewOrgFinance, roleAllows } from "@/lib/permissions/access-role";
import {
  applyPayment,
  calculateInvoice,
  can,
  assertEntitlement,
  assertTimesheetMutable,
  canTransitionInvoice,
  centsToDecimalString,
  interpretCheckout,
  mapStripeSubscriptionStatus,
  moneyToCents,
  nextInvoiceNumber,
  outstandingCents,
  slugify,
} from "@/lib/permissions";

describe("authorization", () => {
  it("lets admins refund and blocks staff and clients", () => {
    expect(can("SUPER_ADMIN", "invoices:refund")).toBe(true);
    expect(can("ADMIN", "invoices:refund")).toBe(true);
    expect(can("STAFF", "invoices:refund")).toBe(false);
    expect(can("STAFF", "invoices:write")).toBe(true);
    expect(can("CLIENT", "billing:pay")).toBe(true);
    expect(can("CLIENT", "projects:write")).toBe(false);
    expect(can("STAFF", "invoices:write", "PROJECT_MANAGER")).toBe(false);
    expect(can("STAFF", "finance:view", "PROJECT_MANAGER")).toBe(false);
    expect(can("STAFF", "invoices:write", "FINANCE_MANAGER")).toBe(true);
    expect(can("STAFF", "settings:manage", "FINANCE_MANAGER")).toBe(false);
    expect(can("STAFF", "users:manage", "FINANCE_STAFF")).toBe(false);
    expect(can("ADMIN", "settings:manage", "SYSTEM_ADMINISTRATOR")).toBe(true);
    expect(can("ADMIN", "finance:view", "SYSTEM_ADMINISTRATOR")).toBe(false);
    expect(roleAllows("AUDITOR", "records:archive")).toBe(false);
    expect(() => assertCanAssign({ role: "CLIENT", accessRole: "CLIENT_OWNER" }, "SUPER_ADMIN")).toThrow(/internal staff/);
    expect(canViewOrgFinance({ role: "STAFF", accessRole: "PROJECT_MANAGER", organizationId: "guudle" }, "northline")).toBe(false);
    expect(canViewOrgFinance({ role: "CLIENT", accessRole: "CLIENT_FINANCE", organizationId: "northline" }, "malmal")).toBe(false);
    expect(canViewOrgFinance({ role: "CLIENT", accessRole: "CLIENT_FINANCE", organizationId: "northline" }, "northline")).toBe(true);
  });
});

describe("list queries", () => {
  it("caps page size and rejects external redirects", () => {
    const list = parseListQuery(new URLSearchParams("page=2&pageSize=500&sort=name&dir=asc"), ["name", "updatedAt"], "updatedAt");
    expect(list).toMatchObject({ page: 2, pageSize: 20, skip: 20, sort: "name", dir: "asc" });
    expect(parseListQuery(new URLSearchParams("sort=password"), ["name"], "name").sort).toBe("name");
    expect(safeAppPath("https://evil.example", "/admin")).toBe("/admin");
    expect(safeAppPath("/admin/projects?q=north", "/admin")).toBe("/admin/projects?q=north");
  });
});

describe("invoices", () => {
  it("calculates tax in cents", () => {
    expect(calculateInvoice([{ quantity: 2, unitAmountCents: 1050 }], 1000)).toEqual({ subtotal: 2100, tax: 210, total: 2310 });
  });

  it("rejects a payment that exceeds the balance and marks a full payment paid", () => {
    expect(applyPayment({ status: "ISSUED", totalCents: 5000, paidCents: 0, paymentCents: 2000 })).toEqual({ status: "PARTIALLY_PAID", paidCents: 2000 });
    expect(applyPayment({ status: "OVERDUE", totalCents: 5000, paidCents: 2000, paymentCents: 3000 })).toEqual({ status: "PAID", paidCents: 5000 });
    expect(() => applyPayment({ status: "DRAFT", totalCents: 5000, paidCents: 0, paymentCents: 5000 })).toThrow(/issued or overdue/);
  });

  it("blocks illegal status jumps", () => {
    expect(canTransitionInvoice("DRAFT", "ISSUED")).toBe(true);
    expect(canTransitionInvoice("PAID", "VOID")).toBe(false);
    expect(canTransitionInvoice("PAID", "REFUNDED")).toBe(true);
  });

  it("numbers invoices and sums outstanding balances", () => {
    expect(nextInvoiceNumber(null)).toBe("INV-01001");
    expect(nextInvoiceNumber("INV-01008")).toBe("INV-01009");
    expect(outstandingCents([
      { status: "PARTIALLY_PAID", totalCents: 5000, paidCents: 1000 },
      { status: "PAID", totalCents: 9000, paidCents: 9000 },
      { status: "OVERDUE", totalCents: 2000, paidCents: 0 },
    ])).toBe(6000);
  });
});

describe("money and checkout interpretation", () => {
  it("converts decimal strings without binary drift", () => {
    expect(moneyToCents("10.10")).toBe(1010);
    expect(centsToDecimalString(1010)).toBe("10.10");
    expect(slugify("Northline Logistics")).toBe("northline-logistics");
  });

  it("ignores unpaid checkouts and rejects missing invoice metadata", () => {
    expect(interpretCheckout({ id: "cs_1", mode: "payment", payment_status: "unpaid", amount_total: 100, payment_intent: null, customer: null, subscription: null, metadata: {} }).kind).toBe("ignore");
    expect(interpretCheckout({ id: "cs_2", mode: "payment", payment_status: "paid", amount_total: 100, payment_intent: "pi_1", customer: null, subscription: null, metadata: {} }).kind).toBe("reject");
    const paid = interpretCheckout({ id: "cs_3", mode: "payment", payment_status: "paid", amount_total: 490000, payment_intent: "pi_2", customer: "cus_1", subscription: null, metadata: { invoiceId: "inv", organizationId: "org" } });
    expect(paid).toMatchObject({ kind: "invoice", amountCents: 490000, paymentIntentId: "pi_2" });
  });

  it("locks approved timesheets and plan entitlements", () => {
    expect(() => assertTimesheetMutable("APPROVED")).toThrow(/cannot be changed/);
    expect(() => assertTimesheetMutable("SUBMITTED")).not.toThrow();
    expect(() => assertEntitlement(["support"], "projects")).toThrow(/does not include projects/);
    expect(() => assertEntitlement(["support"], "support")).not.toThrow();
  });

  it("maps Stripe subscription states", () => {
    expect(mapStripeSubscriptionStatus("active")).toBe("ACTIVE");
    expect(mapStripeSubscriptionStatus("past_due")).toBe("PAST_DUE");
    expect(mapStripeSubscriptionStatus("unpaid")).toBe("CANCELED");
  });
});

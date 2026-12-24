import { roleAllows, type AccessRole } from "./access-role";

export const ROLES = ["SUPER_ADMIN", "ADMIN", "STAFF", "CLIENT"] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | "clients:write"
  | "team:write"
  | "projects:write"
  | "tasks:write"
  | "time:write"
  | "invoices:write"
  | "invoices:void"
  | "invoices:refund"
  | "subscriptions:write"
  | "tickets:triage"
  | "tickets:create"
  | "documents:write"
  | "reports:read"
  | "audit:read"
  | "billing:pay"
  | "contracts:write"
  | "catalog:write"
  | "enquiries:read"
  | "finance:view"
  | "settings:manage"
  | "users:manage"
  | "records:archive";

const STAFF: Permission[] = [
  "projects:write",
  "tasks:write",
  "time:write",
  "invoices:write",
  "tickets:triage",
  "documents:write",
  "reports:read",
  "contracts:write",
  "enquiries:read",
];

const CLIENT: Permission[] = ["tickets:create", "documents:write", "billing:pay"];

export function can(role: Role, permission: Permission, accessRole?: AccessRole) {
  if (accessRole) return roleAllows(accessRole, permission as Parameters<typeof roleAllows>[1]);
  if (role === "SUPER_ADMIN" || role === "ADMIN") return true;
  if (role === "STAFF") return STAFF.includes(permission);
  return CLIENT.includes(permission);
}

export function assertCan(subject: Role | { role: Role; accessRole?: AccessRole }, permission: Permission) {
  const allowed = typeof subject === "string" ? can(subject, permission) : can(subject.role, permission, subject.accessRole);
  if (!allowed) throw new Error("You do not have permission to do that");
}

export function isInternal(role: Role) {
  return role !== "CLIENT";
}

export type InvoiceStatus = "DRAFT" | "SENT" | "ISSUED" | "PARTIALLY_PAID" | "PAID" | "OVERDUE" | "VOID" | "REFUNDED" | "UNCOLLECTIBLE";

const INVOICE_TRANSITIONS: Record<InvoiceStatus, InvoiceStatus[]> = {
  DRAFT: ["ISSUED", "VOID"],
  SENT: ["PARTIALLY_PAID", "PAID", "OVERDUE", "VOID", "UNCOLLECTIBLE"],
  ISSUED: ["PARTIALLY_PAID", "PAID", "OVERDUE", "VOID", "UNCOLLECTIBLE"],
  PARTIALLY_PAID: ["PAID", "OVERDUE", "VOID", "UNCOLLECTIBLE"],
  OVERDUE: ["PARTIALLY_PAID", "PAID", "VOID", "UNCOLLECTIBLE"],
  PAID: ["REFUNDED"],
  VOID: [],
  REFUNDED: [],
  UNCOLLECTIBLE: [],
};

export function isCollectible(status: InvoiceStatus) {
  return status === "SENT" || status === "ISSUED" || status === "PARTIALLY_PAID" || status === "OVERDUE";
}

export function canTransitionInvoice(from: InvoiceStatus, to: InvoiceStatus) {
  return INVOICE_TRANSITIONS[from].includes(to);
}

export function applyPayment(input: {
  status: InvoiceStatus;
  totalCents: number;
  paidCents: number;
  paymentCents: number;
}) {
  if (!isCollectible(input.status)) {
    throw new Error("Only issued or overdue invoices can accept a payment");
  }
  if (!Number.isInteger(input.paymentCents) || input.paymentCents <= 0) {
    throw new Error("Payment amount must be a positive amount in cents");
  }
  const balance = input.totalCents - input.paidCents;
  if (input.paymentCents > balance) throw new Error("Payment exceeds the outstanding balance");
  const paidCents = input.paidCents + input.paymentCents;
  const status: InvoiceStatus = paidCents === input.totalCents ? "PAID" : input.status === "OVERDUE" ? "OVERDUE" : "PARTIALLY_PAID";
  return { status, paidCents };
}

export function calculateInvoice(lines: { quantity: number; unitAmountCents: number }[], taxBps: number) {
  if (!Number.isInteger(taxBps) || taxBps < 0 || taxBps > 2500) {
    throw new Error("Tax must be between 0 and 25 percent");
  }
  if (lines.length === 0) throw new Error("Add at least one invoice line");
  const subtotal = lines.reduce((sum, line) => {
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 10000) {
      throw new Error("Invalid quantity");
    }
    if (!Number.isInteger(line.unitAmountCents) || line.unitAmountCents < 0 || line.unitAmountCents > 100_000_000) {
      throw new Error("Invalid unit amount");
    }
    return sum + line.quantity * line.unitAmountCents;
  }, 0);
  const tax = Math.round((subtotal * taxBps) / 10000);
  return { subtotal, tax, total: subtotal + tax };
}

export function moneyToCents(value: string | number) {
  const raw = String(value).trim();
  if (!/^-?\d+(\.\d{1,2})?$/.test(raw)) throw new Error("Invalid money value");
  const negative = raw.startsWith("-");
  const [whole, frac = ""] = raw.replace("-", "").split(".");
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2));
  if (!Number.isSafeInteger(cents)) throw new Error("Invalid money value");
  return negative ? -cents : cents;
}

export function centsToDecimalString(cents: number) {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

export function outstandingCents(invoices: { status: InvoiceStatus; totalCents: number; paidCents: number }[]) {
  return invoices.reduce((sum, invoice) => {
    if (!isCollectible(invoice.status)) return sum;
    return sum + Math.max(0, invoice.totalCents - invoice.paidCents);
  }, 0);
}

export function nextInvoiceNumber(latest: string | null) {
  const current = latest ? Number(latest.match(/(\d+)$/)?.[1] ?? "1000") : 1000;
  const next = Number.isFinite(current) ? current + 1 : 1001;
  return `INV-${String(next).padStart(5, "0")}`;
}

export function slugify(input: string) {
  const slug = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || "item";
}

export function assertTimesheetMutable(status: "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED") {
  if (status === "APPROVED") throw new Error("Approved timesheets cannot be changed");
}

export function assertEntitlement(entitlements: string[], key: string) {
  if (!entitlements.includes(key)) throw new Error(`The current plan does not include ${key}`);
}

export function periodBounds(from?: string, to?: string) {
  const end = to ? new Date(`${to}T23:59:59.999Z`) : new Date();
  const start = from ? new Date(`${from}T00:00:00.000Z`) : new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1));
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    throw new Error("Enter a valid reporting period");
  }
  return { start, end };
}

export function safeFilename(name: string) {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/^\.+/, "").slice(0, 80);
  return cleaned || "file";
}

export function mapStripeSubscriptionStatus(status: string): "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "INCOMPLETE" {
  switch (status) {
    case "trialing":
      return "TRIALING";
    case "active":
      return "ACTIVE";
    case "past_due":
      return "PAST_DUE";
    case "canceled":
    case "unpaid":
    case "incomplete_expired":
      return "CANCELED";
    default:
      return "INCOMPLETE";
  }
}

type StripeId = string | { id: string } | null;

function idOf(value: StripeId) {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

export function interpretCheckout(session: {
  id: string;
  mode: string | null;
  payment_status: string | null;
  amount_total: number | null;
  payment_intent: StripeId;
  customer: StripeId;
  subscription: StripeId;
  metadata: Record<string, string> | null;
}) {
  if (session.payment_status !== "paid") return { kind: "ignore" as const };
  if (session.mode === "payment") {
    if (!session.metadata?.invoiceId || !session.metadata.organizationId || session.amount_total == null) {
      return { kind: "reject" as const, reason: "Checkout session is missing invoice metadata" };
    }
    return {
      kind: "invoice" as const,
      checkoutSessionId: session.id,
      paymentIntentId: idOf(session.payment_intent),
      amountCents: session.amount_total,
      invoiceId: session.metadata.invoiceId,
      organizationId: session.metadata.organizationId,
    };
  }
  if (session.mode === "subscription") {
    const subscriptionId = idOf(session.subscription);
    if (!session.metadata?.organizationId || !session.metadata.planId || !subscriptionId || session.amount_total == null) {
      return { kind: "reject" as const, reason: "Subscription checkout is missing plan metadata" };
    }
    return {
      kind: "subscription" as const,
      checkoutSessionId: session.id,
      organizationId: session.metadata.organizationId,
      planId: session.metadata.planId,
      localSubscriptionId: session.metadata.localSubscriptionId || null,
      interval: session.metadata.interval === "ANNUAL" ? "ANNUAL" as const : "MONTHLY" as const,
      amountCents: session.amount_total,
      stripeCustomerId: idOf(session.customer),
      stripeSubscriptionId: subscriptionId,
    };
  }
  return { kind: "ignore" as const };
}

export function paidCentsFromPayments(payments: { status: string; amount: { toString(): string } | string | number }[]) {
  return payments.reduce((sum, payment) => {
    if (payment.status !== "SUCCEEDED") return sum;
    return sum + moneyToCents(typeof payment.amount === "object" ? payment.amount.toString() : payment.amount);
  }, 0);
}

import { db } from "@/lib/db";
import { contractedMonthlyCents } from "@/lib/billing/commercial";
import { accountWatchLabel, daysOverdue, type WatchLabel } from "@/lib/billing/enforcement";
import { isCollectible, moneyToCents, paidCentsFromPayments, type InvoiceStatus } from "@/lib/permissions";

export function reportingWindow(period: string, now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  if (period === "previous") {
    const start = new Date(Date.UTC(year, month - 1, 1));
    return { start, end: new Date(Date.UTC(year, month, 1) - 1), label: "Previous month" };
  }
  if (period === "ytd") return { start: new Date(Date.UTC(year, 0, 1)), end: now, label: "Year to date" };
  return { start: new Date(Date.UTC(year, month, 1)), end: now, label: "Current month" };
}

function add(groups: Map<string, number>, currency: string, cents: number) {
  const key = currency.toUpperCase();
  groups.set(key, (groups.get(key) ?? 0) + cents);
}

function rows(groups: Map<string, number>) {
  return [...groups.entries()].map(([currency, cents]) => ({ currency, cents }));
}

export async function oversightSnapshot(period: string) {
  const window = reportingWindow(period);
  const now = Date.now();
  const renewalEnd = new Date(now + 30 * 86_400_000);
  const policy = await db.billingPolicy.findUnique({ where: { id: "default" } });
  const graceDays = policy?.graceDays ?? 7;
  const [
    organizations,
    subscriptions,
    opportunities,
    projectsInDevelopment,
    invoices,
    payments,
    failedPayments,
    refunds,
    renewals,
    audits,
    suspensions,
    reviews,
  ] = await Promise.all([
    db.organization.findMany({
      where: { type: "CLIENT" },
      include: {
        subscriptions: { include: { plan: true, items: true } },
        invoices: { include: { payments: true } },
        serviceSuspensions: true,
        accountReviews: { where: { status: "OPEN" } },
        client: true,
      },
    }),
    db.subscription.findMany({ include: { plan: true, items: true, organization: true } }),
    db.commercialOpportunity.findMany({ where: { createdAt: { gte: window.start, lte: window.end } }, select: { kind: true, status: true } }),
    db.project.count({ where: { status: { in: ["PLANNING", "ACTIVE", "IN_REVIEW"] } } }),
    db.invoice.findMany({ include: { payments: true, creditNotes: true } }),
    db.payment.findMany({ where: { status: "SUCCEEDED", createdAt: { gte: window.start, lte: window.end } } }),
    db.payment.findMany({ where: { status: "FAILED", createdAt: { gte: window.start, lte: window.end } } }),
    db.refund.findMany({ where: { createdAt: { gte: window.start, lte: window.end } } }),
    db.subscription.findMany({
      where: { status: { in: ["ACTIVE", "TRIALING"] }, currentPeriodEnd: { gte: new Date(now), lte: renewalEnd } },
      include: { organization: true, plan: true },
      orderBy: { currentPeriodEnd: "asc" },
      take: 20,
    }),
    db.auditLog.findMany({ where: { createdAt: { gte: window.start, lte: window.end } }, include: { actor: true }, orderBy: { createdAt: "desc" }, take: 12 }),
    db.serviceSuspension.findMany({ where: { status: { in: ["ACTIVE", "SCHEDULED"] } }, include: { organization: true, subscription: { include: { plan: true } } }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.accountReview.findMany({ where: { status: "OPEN" }, include: { organization: true }, orderBy: { createdAt: "desc" }, take: 30 }),
  ]);

  const mrr = new Map<string, number>();
  const arr = new Map<string, number>();
  for (const subscription of subscriptions) {
    if (subscription.status !== "ACTIVE" && subscription.status !== "TRIALING") continue;
    const locked = subscription.items[0] ? moneyToCents(subscription.items[0].unitAmount.toString()) : null;
    const monthly = contractedMonthlyCents({
      interval: subscription.billingInterval,
      lockedUnitCents: locked,
      monthlyCents: moneyToCents(subscription.plan.priceMonthly.toString()),
      annualCents: subscription.plan.priceAnnual ? moneyToCents(subscription.plan.priceAnnual.toString()) : null,
    });
    add(mrr, subscription.plan.currency, monthly);
    add(arr, subscription.plan.currency, monthly * 12);
  }

  const outstanding = new Map<string, number>();
  const received = new Map<string, number>();
  const failed = new Map<string, number>();
  const refunded = new Map<string, number>();
  let overdueInvoices = 0;
  let issuedInvoices = 0;
  let approaching = 0;
  for (const invoice of invoices) {
    const credit = invoice.creditNotes.reduce((sum, note) => sum + moneyToCents(note.amount.toString()), 0);
    const balance = Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments) - credit);
    const collectible = isCollectible(invoice.status as InvoiceStatus) && balance > 0;
    if (collectible) add(outstanding, invoice.currency, balance);
    if (invoice.createdAt >= window.start && invoice.createdAt <= window.end && invoice.status !== "DRAFT" && invoice.status !== "VOID") issuedInvoices += 1;
    const late = daysOverdue(invoice.dueDate, balance, invoice.status, now);
    if (late > 0 && collectible) overdueInvoices += 1;
    if (invoice.purpose === "SUBSCRIPTION" && collectible && invoice.dueDate && invoice.dueDate.getTime() < now && invoice.dueDate.getTime() + graceDays * 86_400_000 >= now) approaching += 1;
  }
  for (const payment of payments) add(received, payment.currency, moneyToCents(payment.amount.toString()));
  for (const payment of failedPayments) add(failed, payment.currency, moneyToCents(payment.amount.toString()));
  for (const refund of refunds) add(refunded, refund.currency, moneyToCents(refund.amount.toString()));

  const directory = organizations.map((organization) => {
    const overdue = organization.invoices.some((invoice) => {
      const balance = Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments));
      return daysOverdue(invoice.dueDate, balance, invoice.status, now) > 0 && isCollectible(invoice.status as InvoiceStatus);
    });
    const paymentDue = organization.invoices.some((invoice) => {
      const balance = Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments));
      if (!invoice.dueDate || balance <= 0 || !isCollectible(invoice.status as InvoiceStatus)) return false;
      const untilDue = invoice.dueDate.getTime() - now;
      return untilDue >= 0 && untilDue <= 7 * 86_400_000;
    });
    const live = organization.subscriptions.some((item) => item.status === "ACTIVE" || item.status === "TRIALING" || item.status === "PAST_DUE");
    const label = accountWatchLabel({
      organizationStatus: organization.status,
      terminationPending: organization.accountReviews.some((review) => review.kind === "TERMINATION"),
      suspensionActive: organization.serviceSuspensions.some((item) => item.status === "ACTIVE"),
      suspensionScheduled: organization.serviceSuspensions.some((item) => item.status === "SCHEDULED"),
      overdue,
      paymentDue,
      trial: organization.subscriptions.some((item) => item.status === "TRIALING") || organization.status === "TRIAL",
      cancelledOnly: !live && organization.subscriptions.some((item) => item.status === "CANCELED"),
    });
    return { organization, label };
  });

  return {
    window,
    registeredClients: organizations.length,
    activeOrganizations: organizations.filter((item) => item.status === "ACTIVE").length,
    suspendedOrganizations: organizations.filter((item) => item.status === "SUSPENDED").length,
    terminatedOrganizations: organizations.filter((item) => item.status === "TERMINATED").length,
    activeSubscriptions: subscriptions.filter((item) => item.status === "ACTIVE" || item.status === "TRIALING").length,
    newSubscriptions: subscriptions.filter((item) => item.createdAt >= window.start && item.createdAt <= window.end).length,
    cancelledSubscriptions: subscriptions.filter((item) => item.canceledAt && item.canceledAt >= window.start && item.canceledAt <= window.end).length,
    projectRequests: opportunities.filter((item) => item.kind === "CUSTOM_PROJECT").length,
    saasOpportunities: opportunities.filter((item) => item.kind === "CUSTOM_SAAS").length,
    projectsInDevelopment,
    issuedInvoices,
    overdueInvoices,
    approaching,
    mrr: rows(mrr),
    arr: rows(arr),
    outstanding: rows(outstanding),
    received: rows(received),
    failed: rows(failed),
    refunded: rows(refunded),
    renewals,
    audits,
    suspensions,
    reviews,
    directory,
    policy,
  };
}

export type DirectoryLabel = WatchLabel;

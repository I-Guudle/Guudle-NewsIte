import "server-only";
import { db } from "@/lib/db";
import { canTransitionOpportunity, deliveryMayStart } from "@/lib/billing/commercial";
import { suspensionEligibility } from "@/lib/billing/enforcement";
import { nextTerminationStage, reactivationDecision, reminderKind, retentionPlan, terminationReadyForCompletion } from "@/lib/billing/lifecycle";
import { queueNotice } from "@/server/services/notices";
import { allows } from "@/lib/permissions/access-role";
import {
  assertCan,
  calculateInvoice,
  centsToDecimalString,
  isCollectible,
  moneyToCents,
  nextInvoiceNumber,
  paidCentsFromPayments,
} from "@/lib/permissions";
import { audit, type Actor } from "@/server/services/accounts";
import { withTenant } from "@/server/tenancy/transaction";

const COMPONENT_KINDS = ["DISCOVERY", "DEVELOPMENT", "MILESTONE", "LICENCE", "HOSTING", "MAINTENANCE", "SUPPORT", "ENHANCEMENT"] as const;

export async function submitOpportunity(input: {
  kind: "CUSTOM_PROJECT" | "CUSTOM_SAAS";
  title: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  industry?: string;
  category?: string;
  summary: string;
  requirements?: string;
  timeline?: string;
  budgetRange?: string;
  organizationId?: string;
}) {
  const organization = input.organizationId
    ? await db.organization.findFirst({ where: { id: input.organizationId, type: "CLIENT" } })
    : null;
  const row = await db.commercialOpportunity.create({
    data: {
      kind: input.kind,
      title: input.title,
      companyName: input.companyName,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone || null,
      industry: input.industry || null,
      category: input.category || null,
      summary: input.summary,
      requirements: input.requirements || null,
      timeline: input.timeline || null,
      budgetRange: input.budgetRange || null,
      organizationId: organization?.id,
      status: "SUBMITTED",
    },
  });
  const internal = await db.organization.findFirst({ where: { type: "INTERNAL" } });
  if (internal) {
    await db.portalNotification.create({
      data: {
        organizationId: internal.id,
        title: input.kind === "CUSTOM_SAAS" ? "Custom SaaS request" : "Custom project request",
        body: `${input.companyName}: ${input.title}`,
        href: `/admin/opportunities/${row.id}`,
      },
    });
  }
  await audit(null, "opportunity.submit", "CommercialOpportunity", row.id, { kind: input.kind, email: input.email });
  return row;
}

export async function linkOpportunity(actor: Actor, id: string, organizationId: string) {
  assertCan(actor, "clients:write");
  const organization = await db.organization.findFirst({ where: { id: organizationId, type: "CLIENT" } });
  if (!organization) throw new Error("Choose a client workspace");
  await db.commercialOpportunity.update({ where: { id }, data: { organizationId: organization.id } });
  await audit(actor.id, "opportunity.link", "CommercialOpportunity", id, { organizationId: organization.id });
}

export async function advanceOpportunity(actor: Actor, id: string, status: string) {
  assertCan(actor, "clients:write");
  const row = await db.commercialOpportunity.findUnique({ where: { id } });
  if (!row) throw new Error("Request not found");
  if (!canTransitionOpportunity(row.status, status)) throw new Error(`This request cannot move from ${row.status} to ${status}`);
  const updated = await db.commercialOpportunity.update({ where: { id }, data: { status: status as never } });
  await audit(actor.id, "opportunity.status", "CommercialOpportunity", id, { from: row.status, to: status });
  return updated;
}

export async function approveOpportunity(actor: Actor, id: string, side: "internal" | "client") {
  if (side === "client") {
    if (actor.role !== "CLIENT") throw new Error("You do not have permission to do that");
  } else assertCan(actor, "clients:write");
  const row = await db.commercialOpportunity.findUnique({ where: { id } });
  if (!row) throw new Error("Request not found");
  if (side === "client" && row.organizationId !== actor.organizationId) throw new Error("Request not found");
  if (!["PROPOSAL_SENT", "CLIENT_REVIEW", "NEGOTIATION", "APPROVED"].includes(row.status)) {
    throw new Error("The proposal is not ready for approval");
  }
  const updated = await db.commercialOpportunity.update({
    where: { id },
    data: side === "client" ? { clientApprovedAt: new Date(), status: "APPROVED" } : { internalApprovedAt: new Date() },
  });
  await audit(actor.id, side === "client" ? "opportunity.client_approved" : "opportunity.internal_approved", "CommercialOpportunity", id);
  return updated;
}

export async function quoteOpportunity(actor: Actor, id: string, input: {
  proposedPrice?: string;
  taxPercent?: number;
  discount?: string;
  deposit?: string;
  recurringFee?: string;
  hostingFee?: string;
  validUntil?: string;
}) {
  assertCan(actor, "clients:write");
  const data = {
    proposedPrice: input.proposedPrice ? centsToDecimalString(moneyToCents(input.proposedPrice)) : undefined,
    taxBps: input.taxPercent == null ? undefined : Math.round(input.taxPercent * 100),
    discount: input.discount ? centsToDecimalString(moneyToCents(input.discount)) : undefined,
    depositRequired: input.deposit ? centsToDecimalString(moneyToCents(input.deposit)) : undefined,
    recurringFee: input.recurringFee ? centsToDecimalString(moneyToCents(input.recurringFee)) : undefined,
    hostingFee: input.hostingFee ? centsToDecimalString(moneyToCents(input.hostingFee)) : undefined,
    estimateValidUntil: input.validUntil ? new Date(`${input.validUntil}T00:00:00.000Z`) : undefined,
  };
  if (data.taxBps != null && (data.taxBps < 0 || data.taxBps > 2500)) throw new Error("Tax must be between 0 and 25 percent");
  const updated = await db.commercialOpportunity.update({ where: { id }, data });
  await audit(actor.id, "opportunity.quote", "CommercialOpportunity", id, { proposedPrice: data.proposedPrice ?? null });
  return updated;
}

export async function addCommercialComponent(actor: Actor, opportunityId: string, input: { kind: string; description: string; amount: string; billingInterval?: "MONTHLY" | "ANNUAL" | "" }) {
  assertCan(actor, "clients:write");
  if (!(COMPONENT_KINDS as readonly string[]).includes(input.kind)) throw new Error("Choose a commercial component");
  const row = await db.commercialComponent.create({
    data: {
      opportunityId,
      kind: input.kind,
      description: input.description,
      amount: centsToDecimalString(moneyToCents(input.amount)),
      billingInterval: input.billingInterval || null,
    },
  });
  await audit(actor.id, "opportunity.component", "CommercialComponent", row.id, { kind: input.kind });
  return row;
}

export async function addScheduleItem(actor: Actor, opportunityId: string, input: { kind: string; label: string; amount: string; dueOn?: string }) {
  assertCan(actor, "invoices:write");
  const row = await db.paymentScheduleItem.create({
    data: {
      opportunityId,
      kind: input.kind === "DEPOSIT" || input.kind === "RECURRING" ? input.kind : "MILESTONE",
      label: input.label,
      amount: centsToDecimalString(moneyToCents(input.amount)),
      dueOn: input.dueOn ? new Date(`${input.dueOn}T00:00:00.000Z`) : null,
    },
  });
  await audit(actor.id, "schedule.create", "PaymentScheduleItem", row.id);
  return row;
}

export async function startDelivery(actor: Actor, opportunityId: string) {
  assertCan(actor, "projects:write");
  const row = await db.commercialOpportunity.findUnique({ where: { id: opportunityId }, include: { schedule: true, organization: true } });
  if (!row || !row.organizationId || !row.organization) throw new Error("Link the request to a client before creating the project");
  const deposit = row.schedule.filter((item) => item.kind === "DEPOSIT");
  const depositCents = deposit.reduce((sum, item) => sum + moneyToCents(item.amount.toString()), 0);
  const depositPaid = deposit.length === 0 || deposit.some((item) => item.status === "PAID");
  if (!deliveryMayStart({
    status: row.status,
    clientApproved: Boolean(row.clientApprovedAt),
    internalApproved: Boolean(row.internalApprovedAt),
    depositCents,
    depositPaid,
  })) {
    throw new Error("Delivery starts after internal approval, client acceptance, and the agreed deposit");
  }
  if (row.projectId) return db.project.findUniqueOrThrow({ where: { id: row.projectId } });
  const client = await db.client.findUnique({ where: { organizationId: row.organizationId } });
  const project = await withTenant(row.organizationId, (tx) => tx.project.create({
    data: {
      organizationId: row.organizationId!,
      clientId: client?.id,
      name: row.title,
      description: row.summary,
      status: "PLANNING",
    },
  }));
  await db.commercialOpportunity.update({ where: { id: row.id }, data: { projectId: project.id, status: "PROJECT_SETUP" } });
  await audit(actor.id, "opportunity.project", "Project", project.id, { opportunityId });
  return project;
}

export async function invoiceScheduleItem(actor: Actor, scheduleId: string) {
  assertCan(actor, "invoices:write");
  const item = await db.paymentScheduleItem.findUnique({ where: { id: scheduleId }, include: { opportunity: true } });
  if (!item || !item.opportunity.organizationId) throw new Error("Schedule item not found");
  if (item.invoiceId) throw new Error("This schedule item already has an invoice");
  if (!["APPROVED", "CONTRACT_SIGNED", "DEPOSIT_PENDING", "PROJECT_SETUP", "IN_DEVELOPMENT", "TESTING", "DEPLOYMENT", "MAINTENANCE"].includes(item.opportunity.status)) {
    throw new Error("Invoice the schedule after the proposal is approved");
  }
  const cents = moneyToCents(item.amount.toString());
  const totals = calculateInvoice([{ quantity: 1, unitAmountCents: cents }], item.opportunity.taxBps);
  const latest = await db.invoice.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
  const invoice = await withTenant(item.opportunity.organizationId, (tx) => tx.invoice.create({
    data: {
      organizationId: item.opportunity.organizationId!,
      number: nextInvoiceNumber(latest?.number ?? null),
      status: "ISSUED",
      currency: item.opportunity.currency,
      purpose: item.kind === "RECURRING" ? "RECURRING" : item.kind === "DEPOSIT" ? "DEPOSIT" : "MILESTONE",
      subtotal: centsToDecimalString(totals.subtotal),
      tax: centsToDecimalString(totals.tax),
      total: centsToDecimalString(totals.total),
      dueDate: item.dueOn,
      lines: { create: [{ description: item.label, quantity: 1, unitAmount: centsToDecimalString(cents) }] },
    },
  }));
  await db.paymentScheduleItem.update({ where: { id: item.id }, data: { invoiceId: invoice.id, status: "INVOICED" } });
  await audit(actor.id, "schedule.invoice", "Invoice", invoice.id, { scheduleId });
  return invoice;
}

export async function syncSchedulePayments(actor: Actor) {
  assertCan(actor, "invoices:write");
  const items = await db.paymentScheduleItem.findMany({ where: { invoiceId: { not: null }, status: { not: "PAID" } } });
  for (const item of items) {
    const invoice = item.invoiceId ? await db.invoice.findUnique({ where: { id: item.invoiceId }, include: { payments: true } }) : null;
    if (invoice?.status === "PAID") {
      await db.paymentScheduleItem.update({ where: { id: item.id }, data: { status: "PAID" } });
    }
  }
}

function balanceCents(invoice: { total: { toString(): string }; payments: { status: string; amount: { toString(): string } }[] }) {
  return Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments));
}

export async function runPaymentReminders(actor: Actor | null) {
  if (actor) assertCan(actor, "invoices:write");
  const invoices = await db.invoice.findMany({
    where: { status: { in: ["SENT", "ISSUED", "PARTIALLY_PAID", "OVERDUE"] }, dueDate: { not: null } },
    include: { payments: true, organization: { include: { subscriptions: { include: { plan: true }, orderBy: { createdAt: "desc" }, take: 1 } } } },
  });
  const now = Date.now();
  const day = new Date().toISOString().slice(0, 10);
  let created = 0;
  for (const invoice of invoices) {
    if (!invoice.dueDate || !isCollectible(invoice.status) || balanceCents(invoice) <= 0) continue;
    const policy = await policyRow();
    const kind = reminderKind({
      due: invoice.dueDate,
      now,
      balanceCents: balanceCents(invoice),
      status: invoice.status,
      reminderDaysBefore: policy.reminderDaysBefore,
      graceDays: policy.graceDays,
      warningDays: policy.warningDays,
    });
    if (!kind) continue;
    if (kind === "PAYMENT_OVERDUE" && invoice.status !== "OVERDUE") {
      await db.invoice.update({ where: { id: invoice.id }, data: { status: "OVERDUE" } });
    }
    const notice = await queueNotice({
      organizationId: invoice.organizationId,
      kind,
      referenceType: "Invoice",
      referenceId: invoice.id,
      period: day,
      title: `${kind.replaceAll("_", " ")} · ${invoice.number}`,
      body: `${invoice.number} is tracked as ${kind.replaceAll("_", " ").toLowerCase()}. Email is sent only after SMTP delivery is connected.`,
      href: "/portal/invoices",
    });
    if (!notice.created) continue;
    await db.paymentReminder.create({
      data: {
        organizationId: invoice.organizationId,
        invoiceId: invoice.id,
        kind,
        channel: "record",
        note: `${kind} recorded for ${invoice.number}. Email was not sent.`,
      },
    });
    created += 1;
  }
  const dueSuspensions = await db.serviceSuspension.findMany({
    where: { status: "SCHEDULED", effectiveAt: { lte: new Date() } },
  });
  for (const row of dueSuspensions) {
    if (!row.invoiceId || !row.subscriptionId) continue;
    const invoice = await db.invoice.findUnique({ where: { id: row.invoiceId }, include: { payments: true, organization: true } });
    if (!invoice) continue;
    const policy = await policyRow();
    const reviews = await db.accountReview.count({
      where: { organizationId: row.organizationId, invoiceId: row.invoiceId, status: "OPEN", kind: { in: ["DISPUTE", "ARRANGEMENT", "EXEMPTION"] } },
    });
    const warning = await db.paymentReminder.findFirst({ where: { invoiceId: row.invoiceId, kind: { in: ["OVERDUE", "WARNING", "PAYMENT_OVERDUE", "FINAL_SUSPENSION_WARNING"] } } });
    const decision = suspensionEligibility({
      purpose: invoice.purpose,
      status: invoice.status,
      balanceCents: balanceCents(invoice),
      dueDate: invoice.dueDate,
      now: Date.now(),
      graceDays: policy.graceDays,
      warningSent: Boolean(warning),
      requireWarning: policy.requireWarning,
      eligiblePurposes: policy.eligiblePurposes,
      blockedReview: reviews > 0,
      alreadySuspended: false,
      organizationStatus: invoice.organization.status,
    });
    if (!decision.eligible) continue;
    await db.serviceSuspension.update({ where: { id: row.id }, data: { status: "ACTIVE" } });
    await queueNotice({
      organizationId: row.organizationId,
      kind: "ACCOUNT_SUSPENDED",
      referenceType: "Subscription",
      referenceId: row.subscriptionId,
      period: row.id,
      title: "Subscription suspended",
      body: row.reason,
      href: "/portal/subscriptions",
    });
    await audit(actor?.id ?? null, "subscription.suspend", "Subscription", row.subscriptionId, { suspensionId: row.id, source: "schedule" });
  }
  await audit(actor?.id ?? null, "payment.reminders", "PaymentReminder", undefined, { created });
  const { runTrialLifecycle } = await import("@/server/services/trials");
  await runTrialLifecycle();
  return { created, emailed: false };
}

async function policyRow() {
  return db.billingPolicy.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });
}

export async function suspendServiceForInvoice(actor: Actor, invoiceId: string, reason: string) {
  if (!allows(actor.accessRole, "accounts.suspend")) throw new Error("You do not have permission to suspend a service");
  if (!reason.trim()) throw new Error("Enter a reason for the suspension");
  const policy = await policyRow();
  const invoice = await db.invoice.findUnique({
    where: { id: invoiceId },
    include: { payments: true, organization: true, subscription: true },
  });
  if (!invoice) throw new Error("Invoice not found");
  const reviews = await db.accountReview.count({
    where: { organizationId: invoice.organizationId, invoiceId: invoice.id, status: "OPEN", kind: { in: ["DISPUTE", "ARRANGEMENT", "EXEMPTION"] } },
  });
  const warning = await db.paymentReminder.findFirst({ where: { invoiceId: invoice.id, kind: { in: ["OVERDUE", "WARNING", "PAYMENT_OVERDUE", "FINAL_SUSPENSION_WARNING"] } } });
  const already = invoice.subscriptionId
    ? await db.serviceSuspension.findFirst({ where: { subscriptionId: invoice.subscriptionId, status: "ACTIVE" } })
    : null;
  const decision = suspensionEligibility({
    purpose: invoice.purpose,
    status: invoice.status,
    balanceCents: balanceCents(invoice),
    dueDate: invoice.dueDate,
    now: Date.now(),
    graceDays: policy.graceDays,
    warningSent: Boolean(warning),
    requireWarning: policy.requireWarning,
    eligiblePurposes: policy.eligiblePurposes,
    blockedReview: reviews > 0,
    alreadySuspended: Boolean(already),
    organizationStatus: invoice.organization.status,
  });
  if (!decision.eligible) throw new Error(decision.blockers[0] ?? "This invoice is not eligible for suspension");
  if (!invoice.subscriptionId) throw new Error("This invoice is not linked to a software subscription. Project charges do not suspend a subscription.");
  if (policy.suspendScope === "ORGANIZATION") {
    await db.organization.update({
      where: { id: invoice.organizationId },
      data: { status: "SUSPENDED", suspendedAt: new Date(), suspensionReason: reason.trim() },
    });
  }
  await db.serviceSuspension.create({
    data: {
      organizationId: invoice.organizationId,
      subscriptionId: invoice.subscriptionId,
      invoiceId: invoice.id,
      scope: policy.suspendScope === "ORGANIZATION" ? "ORGANIZATION" : "SUBSCRIPTION",
      status: "ACTIVE",
      reason: reason.trim(),
      effectiveAt: new Date(),
      actorId: actor.id,
    },
  });
  await db.paymentReminder.create({
    data: {
      organizationId: invoice.organizationId,
      invoiceId: invoice.id,
      kind: "SUSPENDED",
      channel: "record",
      note: `Subscription suspended. ${reason.trim()} Billing, support, and other paid services stay available.`,
    },
  });
  await queueNotice({
    organizationId: invoice.organizationId,
    kind: "ACCOUNT_SUSPENDED",
    referenceType: "Subscription",
    referenceId: invoice.subscriptionId,
    period: invoice.id,
    title: "Subscription suspended",
    body: `${reason.trim()} Billing and support stay available.`,
    href: "/portal/subscriptions",
  });
  await audit(actor.id, "subscription.suspend", "Subscription", invoice.subscriptionId, { invoiceId: invoice.id, reason: reason.trim(), policyId: policy.id });
}

export async function reactivateOrganization(actor: Actor, organizationId: string) {
  assertCan(actor, "invoices:write");
  if (actor.role === "CLIENT") throw new Error("You do not have permission to do that");
  const organization = await db.organization.findFirst({
    where: { id: organizationId, type: "CLIENT", status: "SUSPENDED" },
    include: { invoices: { where: { status: { in: ["SENT", "ISSUED", "PARTIALLY_PAID", "OVERDUE"] } }, include: { payments: true } } },
  });
  if (!organization) throw new Error("Suspended workspace not found");
  const stillOverdue = organization.invoices.some((invoice) => invoice.dueDate && invoice.dueDate.getTime() < Date.now() && balanceCents(invoice) > 0);
  if (stillOverdue) throw new Error("Clear the overdue balance before reactivation");
  await db.organization.update({
    where: { id: organization.id },
    data: { status: "ACTIVE", suspendedAt: null, suspensionReason: null },
  });
  await db.paymentReminder.create({
    data: { organizationId: organization.id, kind: "REACTIVATED", channel: "record", note: "Workspace reactivated after the overdue balance was cleared." },
  });
  await audit(actor.id, "account.reactivate", "Organization", organization.id);
}

export async function scheduleServiceSuspension(actor: Actor, invoiceId: string, reason: string, effectiveOn: string) {
  if (!allows(actor.accessRole, "accounts.suspend")) throw new Error("You do not have permission to schedule a suspension");
  if (!reason.trim() || !effectiveOn) throw new Error("Enter a reason and an effective date");
  const effectiveAt = new Date(effectiveOn);
  if (Number.isNaN(effectiveAt.getTime()) || effectiveAt.getTime() <= Date.now()) throw new Error("Choose a future effective date");
  const invoice = await db.invoice.findUnique({ where: { id: invoiceId }, include: { organization: true } });
  if (!invoice?.subscriptionId) throw new Error("Only a software subscription invoice can be scheduled for suspension");
  if (invoice.organization.status === "TERMINATED") throw new Error("The organization is terminated");
  await db.serviceSuspension.create({
    data: {
      organizationId: invoice.organizationId,
      subscriptionId: invoice.subscriptionId,
      invoiceId: invoice.id,
      scope: "SUBSCRIPTION",
      status: "SCHEDULED",
      reason: reason.trim(),
      effectiveAt,
      actorId: actor.id,
    },
  });
  await audit(actor.id, "subscription.suspension_scheduled", "Subscription", invoice.subscriptionId, { invoiceId, effectiveAt: effectiveAt.toISOString(), reason: reason.trim() });
}

export async function cancelScheduledSuspension(actor: Actor, suspensionId: string, reason: string) {
  if (!allows(actor.accessRole, "accounts.suspend")) throw new Error("You do not have permission to cancel a scheduled suspension");
  if (!reason.trim()) throw new Error("Enter a reason");
  const row = await db.serviceSuspension.findFirst({ where: { id: suspensionId, status: "SCHEDULED" } });
  if (!row) throw new Error("Scheduled suspension not found");
  await db.serviceSuspension.update({ where: { id: row.id }, data: { status: "CANCELLED", liftedAt: new Date(), reason: `${row.reason}\nCancelled: ${reason.trim()}` } });
  await audit(actor.id, "subscription.suspension_cancelled", "Subscription", row.subscriptionId ?? row.id, { suspensionId: row.id });
}

export async function revokeOrganizationSessions(actor: Actor, organizationId: string, reason: string) {
  if (!allows(actor.accessRole, "accounts.suspend") && !allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to revoke sessions");
  if (!reason.trim()) throw new Error("Enter a reason");
  const organization = await db.organization.findFirst({ where: { id: organizationId, type: "CLIENT" } });
  if (!organization) throw new Error("Client workspace not found");
  await db.session.updateMany({ where: { user: { organizationId }, revokedAt: null }, data: { revokedAt: new Date() } });
  await audit(actor.id, "account.sessions_revoked", "Organization", organizationId, { reason: reason.trim() });
}

export async function restoreIfPolicyAllows(invoiceId: string) {
  const invoice = await db.invoice.findUnique({ where: { id: invoiceId }, include: { payments: true, organization: true, subscription: true } });
  if (!invoice) return { restored: false, reason: "Invoice not found" };
  const verified = invoice.payments.some((payment) => payment.status === "SUCCEEDED");
  const policy = await policyRow();
  const others = await db.invoice.findMany({
    where: {
      organizationId: invoice.organizationId,
      id: { not: invoice.id },
      purpose: { in: policy.eligiblePurposes },
      status: { in: ["SENT", "ISSUED", "PARTIALLY_PAID", "OVERDUE"] },
    },
    include: { payments: true },
  });
  const otherBalance = others.reduce((sum, item) => sum + balanceCents(item), 0);
  const suspension = invoice.subscriptionId
    ? await db.serviceSuspension.findFirst({ where: { subscriptionId: invoice.subscriptionId, status: "ACTIVE" } })
    : null;
  const serviceStillActive = Boolean(invoice.subscription && invoice.subscription.status !== "CANCELED" && invoice.organization.status !== "TERMINATED");
  const decision = reactivationDecision({
    paymentVerified: verified,
    linkedBalanceCents: balanceCents(invoice),
    otherQualifyingBalanceCents: otherBalance,
    serviceStillActive: serviceStillActive || !suspension,
  });
  await queueNotice({
    organizationId: invoice.organizationId,
    kind: "PAYMENT_CONFIRMED",
    referenceType: "Invoice",
    referenceId: invoice.id,
    period: new Date().toISOString().slice(0, 10),
    title: `Payment confirmed · ${invoice.number}`,
    body: decision.reason,
    href: "/portal/invoices",
  });
  await db.accountLifecycleEvent.create({
    data: { organizationId: invoice.organizationId, kind: "PAYMENT_CONFIRMED", status: invoice.status, reason: decision.reason, invoiceId: invoice.id, subscriptionId: invoice.subscriptionId },
  });
  if (!suspension || !decision.restore) return { restored: false, reason: decision.reason };
  await db.serviceSuspension.update({ where: { id: suspension.id }, data: { status: "LIFTED", liftedAt: new Date() } });
  await queueNotice({
    organizationId: invoice.organizationId,
    kind: "ACCOUNT_REACTIVATED",
    referenceType: "Subscription",
    referenceId: invoice.subscriptionId || suspension.id,
    period: suspension.id,
    title: "Subscription access restored",
    body: "The linked invoice is paid and no other qualifying overdue balance remains.",
    href: "/portal/subscriptions",
  });
  await db.accountLifecycleEvent.create({
    data: { organizationId: invoice.organizationId, kind: "REACTIVATED", status: "LIFTED", reason: decision.reason, subscriptionId: invoice.subscriptionId, invoiceId: invoice.id },
  });
  await audit(null, "subscription.restore", "Subscription", invoice.subscriptionId ?? suspension.id, { invoiceId: invoice.id, automatic: true });
  return { restored: true, reason: decision.reason };
}

export async function restoreSubscription(actor: Actor, subscriptionId: string) {
  if (!allows(actor.accessRole, "accounts.reactivate")) throw new Error("You do not have permission to restore a subscription");
  const suspension = await db.serviceSuspension.findFirst({
    where: { subscriptionId, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });
  if (!suspension?.invoiceId) throw new Error("This subscription is not suspended");
  const result = await restoreIfPolicyAllows(suspension.invoiceId);
  if (!result.restored) throw new Error(result.reason);
  await audit(actor.id, "subscription.restore", "Subscription", subscriptionId, { suspensionId: suspension.id });
}

async function lifecycle(organizationId: string, kind: string, status: string, reason: string, actorId?: string) {
  await db.accountLifecycleEvent.create({ data: { organizationId, kind, status, reason, actorId: actorId || null } });
}

export async function initiateTermination(actor: Actor, organizationId: string, reason: string) {
  if (!allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to start termination");
  if (!reason.trim()) throw new Error("Enter a reason for termination");
  const organization = await db.organization.findFirst({ where: { id: organizationId, type: "CLIENT" } });
  if (!organization || organization.status === "TERMINATED") throw new Error("Client workspace not found");
  const open = await db.terminationRequest.findFirst({ where: { organizationId, status: { notIn: ["COMPLETED", "RETENTION_APPLIED", "CANCELLED"] } } });
  if (open) throw new Error("A termination is already in progress");
  const policy = await policyRow();
  const request = await db.terminationRequest.create({
    data: { organizationId, reason: reason.trim(), requestedById: actor.id, policyVersion: String(policy.terminationNoticeDays) },
  });
  await db.dataExportRequest.create({
    data: { organizationId, terminationRequestId: request.id, status: "REQUESTED", note: "Export requested before hosted services are closed.", requestedById: actor.id },
  });
  await lifecycle(organizationId, "TERMINATION_REQUESTED", "REQUESTED", reason.trim(), actor.id);
  await audit(actor.id, "account.termination_requested", "TerminationRequest", request.id);
  return request;
}

export async function advanceTermination(actor: Actor, requestId: string, input: {
  contractsReviewed?: boolean;
  invoicesReviewed?: boolean;
  projectsReviewed?: boolean;
  deliverablesReviewed?: boolean;
  subscriptionsReviewed?: boolean;
  retentionReviewed?: boolean;
  dependenciesReviewed?: boolean;
  effectiveOn?: string;
}) {
  if (!allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to advance termination");
  const request = await db.terminationRequest.findUnique({ where: { id: requestId }, include: { organization: true, approvals: true, exports: true } });
  if (!request || request.status === "CANCELLED" || request.status === "COMPLETED" || request.status === "RETENTION_APPLIED") throw new Error("This termination cannot be advanced");
  const next = nextTerminationStage(request.status);
  if (!next || next === "COMPLETED") throw new Error("Use the completion step for the final termination");
  const data = {
    contractsReviewed: input.contractsReviewed ?? request.contractsReviewed,
    invoicesReviewed: input.invoicesReviewed ?? request.invoicesReviewed,
    projectsReviewed: input.projectsReviewed ?? request.projectsReviewed,
    deliverablesReviewed: input.deliverablesReviewed ?? request.deliverablesReviewed,
    subscriptionsReviewed: input.subscriptionsReviewed ?? request.subscriptionsReviewed,
    retentionReviewed: input.retentionReviewed ?? request.retentionReviewed,
    dependenciesReviewed: input.dependenciesReviewed ?? request.dependenciesReviewed,
  };
  if (next === "CONTRACT_REVIEW") {
    const disputes = await db.accountReview.count({ where: { organizationId: request.organizationId, status: "OPEN", kind: "DISPUTE" } });
    if (disputes > 0) throw new Error("Resolve the open billing dispute before termination continues");
  }
  if (next === "NOTICE_ISSUED" && (!data.contractsReviewed || !data.invoicesReviewed)) throw new Error("Review contracts and invoices before issuing notice");
  if (next === "APPROVAL_PENDING") {
    const policy = await policyRow();
    await queueNotice({
      organizationId: request.organizationId,
      kind: "TERMINATION_NOTICE",
      referenceType: "TerminationRequest",
      referenceId: request.id,
      period: "notice",
      title: "Termination notice",
      body: `Termination of ${request.organization.name} is proposed. The notice period on the current policy is ${policy.terminationNoticeDays} days.`,
      href: "/portal/support",
    });
  }
  if (next === "SCHEDULED") {
    const approved = request.approvals.some((item) => item.decision === "APPROVED" && item.approverId !== request.requestedById);
    if (!approved) throw new Error("A different administrator must approve termination before it is scheduled");
    if (!input.effectiveOn) throw new Error("Choose an effective date");
  }
  const effectiveAt = input.effectiveOn ? new Date(input.effectiveOn) : request.effectiveAt;
  if (next === "FINAL_CHECKS" && (!effectiveAt || effectiveAt.getTime() > Date.now())) throw new Error("Final checks start on the effective date");
  await db.terminationRequest.update({
    where: { id: request.id },
    data: { ...data, status: next, effectiveAt, noticeIssuedAt: next === "APPROVAL_PENDING" ? new Date() : request.noticeIssuedAt },
  });
  await lifecycle(request.organizationId, "TERMINATION_ADVANCED", next, request.reason, actor.id);
  await audit(actor.id, "account.termination_advanced", "TerminationRequest", request.id, { to: next });
}

export async function approveTermination(actor: Actor, requestId: string, reason: string) {
  if (!allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to approve termination");
  if (!reason.trim()) throw new Error("Enter a reason");
  const request = await db.terminationRequest.findUnique({ where: { id: requestId } });
  if (!request || request.status !== "APPROVAL_PENDING") throw new Error("This termination is not waiting for approval");
  if (request.requestedById === actor.id) throw new Error("A different administrator must approve termination");
  await db.terminationApproval.create({ data: { terminationRequestId: request.id, approverId: actor.id, decision: "APPROVED", reason: reason.trim() } });
  await audit(actor.id, "account.termination_approved", "TerminationRequest", request.id);
}

export async function recordDataExport(actor: Actor, requestId: string, status: "DELIVERED" | "WAIVED", note: string) {
  if (!allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to record a data export");
  if (!note.trim()) throw new Error("Enter the export or waiver details");
  const request = await db.terminationRequest.findUnique({ where: { id: requestId } });
  if (!request) throw new Error("Termination request not found");
  await db.dataExportRequest.create({
    data: { organizationId: request.organizationId, terminationRequestId: request.id, status, note: note.trim(), requestedById: actor.id, fulfilledAt: new Date() },
  });
  await audit(actor.id, "account.data_export", "TerminationRequest", request.id, { status });
}

export async function cancelPendingTermination(actor: Actor, requestId: string, reason: string) {
  if (!allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to cancel termination");
  if (!reason.trim()) throw new Error("Enter a reason");
  const request = await db.terminationRequest.findUnique({ where: { id: requestId } });
  if (!request || request.status === "COMPLETED" || request.status === "RETENTION_APPLIED" || request.status === "CANCELLED") throw new Error("This termination cannot be cancelled");
  await db.terminationRequest.update({ where: { id: request.id }, data: { status: "CANCELLED", reason: `${request.reason}\nCancelled: ${reason.trim()}` } });
  await lifecycle(request.organizationId, "TERMINATION_CANCELLED", "CANCELLED", reason.trim(), actor.id);
  await audit(actor.id, "account.termination_cancelled", "TerminationRequest", request.id);
}

export async function completeTermination(actor: Actor, requestId: string, confirmationName: string) {
  if (!allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to complete termination");
  const request = await db.terminationRequest.findUnique({ where: { id: requestId }, include: { organization: true, approvals: true, exports: true } });
  if (!request || request.status !== "FINAL_CHECKS") throw new Error("Final checks must be finished before termination");
  const policy = await policyRow();
  const disputes = await db.accountReview.count({ where: { organizationId: request.organizationId, status: "OPEN", kind: "DISPUTE" } });
  const noticeSatisfied = Boolean(request.noticeIssuedAt) && request.noticeIssuedAt!.getTime() + policy.terminationNoticeDays * 86_400_000 <= Date.now();
  const decision = terminationReadyForCompletion({
    contractsReviewed: request.contractsReviewed,
    invoicesReviewed: request.invoicesReviewed,
    projectsReviewed: request.projectsReviewed,
    deliverablesReviewed: request.deliverablesReviewed,
    subscriptionsReviewed: request.subscriptionsReviewed,
    exportReady: request.exports.some((item) => item.status === "DELIVERED" || item.status === "WAIVED"),
    retentionReviewed: request.retentionReviewed,
    noticeSatisfied: policy.terminationNoticeDays === 0 || noticeSatisfied,
    disputesClear: disputes === 0,
    dependenciesReviewed: request.dependenciesReviewed,
    approvalFromOtherAdmin: request.approvals.some((item) => item.decision === "APPROVED" && item.approverId !== request.requestedById),
    effectiveDateReached: Boolean(request.effectiveAt && request.effectiveAt.getTime() <= Date.now()),
    organizationNameConfirmed: confirmationName.trim() === request.organization.name,
  });
  if (!decision.ready) throw new Error(decision.blockers[0] ?? "Termination is not ready");
  const kept = retentionPlan({ customerDeletionAllowed: policy.customerDeletionAllowed });
  await db.$transaction([
    db.organization.update({ where: { id: request.organizationId }, data: { status: "TERMINATED", terminatedAt: new Date(), suspensionReason: request.reason } }),
    db.subscription.updateMany({ where: { organizationId: request.organizationId, status: { in: ["TRIALING", "ACTIVE", "PAST_DUE"] } }, data: { status: "CANCELED", canceledAt: new Date() } }),
    db.contract.updateMany({ where: { organizationId: request.organizationId, status: "ACTIVE" }, data: { status: "TERMINATED" } }),
    db.session.updateMany({ where: { user: { organizationId: request.organizationId }, revokedAt: null }, data: { revokedAt: new Date() } }),
    db.terminationRequest.update({ where: { id: request.id }, data: { status: "COMPLETED", completedAt: new Date() } }),
    db.accountLifecycleEvent.create({ data: { organizationId: request.organizationId, kind: "TERMINATED", status: "COMPLETED", reason: kept.note, actorId: actor.id } }),
  ]);
  await queueNotice({
    organizationId: request.organizationId,
    kind: "TERMINATION_COMPLETED",
    referenceType: "TerminationRequest",
    referenceId: request.id,
    period: "completed",
    title: "Account terminated",
    body: "Access is closed. Invoices, payments, projects, documents, and audit history are retained.",
    href: "/portal/support",
  });
  await audit(actor.id, "account.terminate", "TerminationRequest", request.id, { retained: kept.retain });
}

export async function applyRetention(actor: Actor, requestId: string) {
  if (!allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to apply retention");
  const request = await db.terminationRequest.findUnique({ where: { id: requestId } });
  if (!request || request.status !== "COMPLETED") throw new Error("Retention is applied after termination is completed");
  const policy = await policyRow();
  const kept = retentionPlan({ customerDeletionAllowed: policy.customerDeletionAllowed });
  await db.terminationRequest.update({ where: { id: request.id }, data: { status: "RETENTION_APPLIED", retentionAppliedAt: new Date(), retentionReviewed: true } });
  await lifecycle(request.organizationId, "RETENTION_APPLIED", "RETAINED", kept.note, actor.id);
  await audit(actor.id, "account.retention", "TerminationRequest", request.id, { financialRetentionYears: policy.financialRetentionYears, retained: kept.retain, deleted: false });
}

export async function reinstateOrganization(actor: Actor, requestId: string, confirmationName: string, reason: string) {
  if (!allows(actor.accessRole, "accounts.terminate")) throw new Error("You do not have permission to reinstate an organization");
  if (!reason.trim()) throw new Error("Enter a reason");
  const request = await db.terminationRequest.findUnique({ where: { id: requestId }, include: { organization: true } });
  if (!request || (request.status !== "COMPLETED" && request.status !== "RETENTION_APPLIED")) throw new Error("Only a completed termination can be reinstated");
  if (request.requestedById === actor.id) throw new Error("A different administrator must reinstate the organization");
  if (confirmationName.trim() !== request.organization.name) throw new Error("Type the organization name to confirm reinstatement");
  await db.organization.update({ where: { id: request.organizationId }, data: { status: "ACTIVE", terminatedAt: null, suspensionReason: null } });
  await lifecycle(request.organizationId, "REINSTATED", "ACTIVE", reason.trim(), actor.id);
  await audit(actor.id, "account.reinstate", "Organization", request.organizationId, { requestId: request.id });
}

export async function openAccountReview(actor: Actor, input: { organizationId: string; invoiceId?: string; kind: "DISPUTE" | "ARRANGEMENT" | "EXEMPTION"; reason: string }) {
  if (!allows(actor.accessRole, "invoices.manage") && !allows(actor.accessRole, "accounts.suspend")) throw new Error("You do not have permission to open a billing review");
  if (!input.reason.trim()) throw new Error("Enter a reason");
  await db.accountReview.create({
    data: { organizationId: input.organizationId, invoiceId: input.invoiceId || null, kind: input.kind, reason: input.reason.trim(), requestedById: actor.id },
  });
  await audit(actor.id, "billing.review", "Organization", input.organizationId, { kind: input.kind, invoiceId: input.invoiceId ?? null });
}

export async function saveBillingPolicy(actor: Actor, input: { reminderDaysBefore: number; graceDays: number; warningDays: number; terminationNoticeDays: number; suspendScope: string; eligiblePurposes: string[]; requireWarning: boolean }) {
  if (!allows(actor.accessRole, "settings.manage")) throw new Error("You do not have permission to change billing policy");
  if (input.suspendScope !== "SUBSCRIPTION" && input.suspendScope !== "ORGANIZATION") throw new Error("Choose a suspension scope");
  await db.billingPolicy.upsert({
    where: { id: "default" },
    update: input,
    create: { id: "default", ...input },
  });
  await audit(actor.id, "billing.policy", "BillingPolicy", "default", input);
}

export async function closeContract(actor: Actor, contractId: string) {
  assertCan(actor, "contracts:write");
  const contract = await db.contract.findUnique({ where: { id: contractId } });
  if (!contract) throw new Error("Contract not found");
  if (contract.status === "TERMINATED") throw new Error("This contract is already closed");
  await db.contract.update({ where: { id: contract.id }, data: { status: "TERMINATED" } });
  await audit(actor.id, "contract.close", "Contract", contract.id, { from: contract.status });
}

export async function savePlan(actor: Actor, input: {
  id?: string;
  name: string;
  slug: string;
  description: string;
  productName?: string;
  priceMonthly: string;
  priceAnnual?: string;
  currency: string;
  features: string;
  seatLimit?: string;
  storageMb?: string;
  supportLevel?: string;
  setupFee?: string;
  usageNotes?: string;
  trialDays?: string;
  graceDays?: string;
  taxPercent?: string;
  cancellationPolicy?: string;
  stripeProductId?: string;
  stripePriceId?: string;
  stripeAnnualPriceId?: string;
  visibility: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  entitlements?: string;
}) {
  assertCan(actor, "subscriptions:write");
  let entitlements: string[] | undefined;
  if (typeof input.entitlements === "string") {
    const parsed = input.entitlements.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
    const known = new Set((await db.catalogueApplication.findMany({ select: { entitlementKey: true } })).map((item) => item.entitlementKey));
    known.add("support");
    const unknown = parsed.filter((item) => !known.has(item));
    if (unknown.length) throw new Error(`Unknown application entitlements: ${unknown.join(", ")}`);
    entitlements = parsed;
  }
  const priceMonthly = centsToDecimalString(moneyToCents(input.priceMonthly));
  const priceAnnual = input.priceAnnual ? centsToDecimalString(moneyToCents(input.priceAnnual)) : null;
  const data = {
    name: input.name,
    slug: input.slug,
    description: input.description,
    productName: input.productName || null,
    priceMonthly,
    priceAnnual,
    currency: input.currency,
    features: input.features.split("\n").map((line) => line.trim()).filter(Boolean),
    seatLimit: input.seatLimit ? Number(input.seatLimit) : null,
    storageMb: input.storageMb ? Number(input.storageMb) : null,
    supportLevel: input.supportLevel || null,
    setupFee: input.setupFee ? centsToDecimalString(moneyToCents(input.setupFee)) : null,
    usageNotes: input.usageNotes || null,
    trialDays: input.trialDays ? Number(input.trialDays) : 0,
    graceDays: input.graceDays ? Number(input.graceDays) : 7,
    taxBps: input.taxPercent ? Math.round(Number(input.taxPercent) * 100) : 0,
    cancellationPolicy: input.cancellationPolicy || null,
    stripeProductId: input.stripeProductId || null,
    stripePriceId: input.stripePriceId || null,
    stripeAnnualPriceId: input.stripeAnnualPriceId || null,
    visibility: input.visibility,
    ...(entitlements ? { entitlements } : {}),
  };
  const plan = input.id
    ? await db.plan.update({ where: { id: input.id }, data })
    : await db.plan.create({ data });
  await audit(actor.id, input.id ? "plan.update" : "plan.create", "Plan", plan.id, { visibility: plan.visibility });
  return plan;
}

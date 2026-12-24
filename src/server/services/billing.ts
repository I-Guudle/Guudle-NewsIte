import "server-only";
import { db } from "@/lib/db";
import {
  applyPayment,
  isCollectible,
  assertCan,
  calculateInvoice,
  canTransitionInvoice,
  centsToDecimalString,
  interpretCheckout,
  mapStripeSubscriptionStatus,
  moneyToCents,
  nextInvoiceNumber,
  paidCentsFromPayments,
  type InvoiceStatus,
} from "@/lib/permissions";
import { getStripe, stripeStatus } from "@/lib/stripe";
import { allows, canViewOrgFinance } from "@/lib/permissions/access-role";
import { conversionTarget } from "@/lib/billing/trial-policy";
import { restoreIfPolicyAllows } from "@/server/services/commercial";
import { recordTrialEvent } from "@/server/services/trial-events";
import { queueNotice } from "@/server/services/notices";
import { audit, type Actor } from "@/server/services/accounts";
import { tenantForWrite } from "@/server/tenancy/policy";
import { withTenant } from "@/server/tenancy/transaction";

function parseDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Enter a valid date");
  return date;
}

async function requireClientOrg(organizationId: string) {
  const organization = await db.organization.findUnique({ where: { id: organizationId } });
  if (!organization || organization.type !== "CLIENT") throw new Error("Choose a client workspace");
  return organization;
}

export async function createInvoice(
  actor: Actor,
  input: {
    organizationId: string;
    dueDate?: string;
    notes?: string;
    taxPercent: number;
    lines: { description: string; quantity: number; unitAmount: string }[];
  },
) {
  assertCan(actor, "invoices:write");
  const target = await db.organization.findUnique({ where: { id: input.organizationId } });
  const organizationId = tenantForWrite(actor, input.organizationId, target);
  const taxBps = Math.round(input.taxPercent * 100);
  const priced = input.lines.map((line) => ({
    description: line.description,
    quantity: line.quantity,
    unitAmountCents: moneyToCents(line.unitAmount),
  }));
  const totals = calculateInvoice(
    priced.map((line) => ({ quantity: line.quantity, unitAmountCents: line.unitAmountCents })),
    taxBps,
  );
  const latest = await db.invoice.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
  const number = nextInvoiceNumber(latest?.number ?? null);
  const invoice = await withTenant(organizationId, (tx) => tx.invoice.create({
      data: {
        organizationId,
        number,
        status: "DRAFT",
        subtotal: centsToDecimalString(totals.subtotal),
        tax: centsToDecimalString(totals.tax),
        total: centsToDecimalString(totals.total),
        dueDate: parseDate(input.dueDate),
        notes: input.notes || null,
        lines: {
          create: priced.map((line) => ({
            description: line.description,
            quantity: line.quantity,
            unitAmount: centsToDecimalString(line.unitAmountCents),
          })),
        },
      },
  }));
  await audit(actor.id, "invoice.create", "Invoice", invoice.id);
  return invoice;
}

export async function setInvoiceStatus(actor: Actor, invoiceId: string, status: InvoiceStatus) {
  if (status === "PAID" || status === "REFUNDED" || status === "PARTIALLY_PAID") {
    throw new Error("Record a payment, credit note, or refund instead of setting that status directly");
  }
  const permission = status === "VOID" ? "invoices:void" : "invoices:write";
  assertCan(actor, permission);
  const invoice = await db.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) throw new Error("Invoice not found");
  if (!canTransitionInvoice(invoice.status, status)) throw new Error(`An invoice cannot move from ${invoice.status} to ${status}`);
  const updated = await db.invoice.update({ where: { id: invoiceId }, data: { status } });
  await audit(actor.id, "invoice.status", "Invoice", invoiceId, { from: invoice.status, to: status });
  if (status === "SENT" || status === "ISSUED") {
    await queueNotice({
      organizationId: invoice.organizationId,
      kind: "INVOICE_ISSUED",
      referenceType: "Invoice",
      referenceId: invoice.id,
      period: status,
      title: `Invoice issued · ${invoice.number}`,
      body: `${invoice.number} is now ${status.toLowerCase()}.`,
      href: "/portal/invoices",
    });
  }
  return updated;
}

export async function recordManualPayment(actor: Actor, invoiceId: string, amount: string, details: { method: string; reference: string; receivedOn: string }) {
  if (!allows(actor.accessRole, "payments.record")) throw new Error("You do not have permission to record a payment");
  if (!details.method.trim() || !details.reference.trim() || !details.receivedOn) throw new Error("Record the payment method, reference, and date");
  const receivedOn = new Date(details.receivedOn);
  if (Number.isNaN(receivedOn.getTime())) throw new Error("Enter a valid payment date");
  const invoice = await db.invoice.findUnique({ where: { id: invoiceId }, include: { payments: true } });
  if (!invoice) throw new Error("Invoice not found");
  const paymentCents = moneyToCents(amount);
  const result = applyPayment({
    status: invoice.status,
    totalCents: moneyToCents(invoice.total.toString()),
    paidCents: paidCentsFromPayments(invoice.payments),
    paymentCents,
  });
  await db.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        organizationId: invoice.organizationId,
        invoiceId: invoice.id,
        amount: centsToDecimalString(paymentCents),
        status: "SUCCEEDED",
        method: details.method.trim(),
        reference: details.reference.trim(),
        receivedOn,
        recordedById: actor.id,
      },
    });
    await tx.paymentAllocation.create({
      data: {
        paymentId: payment.id,
        invoiceId: invoice.id,
        amount: centsToDecimalString(paymentCents),
      },
    });
    await tx.invoice.update({ where: { id: invoice.id }, data: { status: result.status } });
  });
  await audit(actor.id, "payment.manual", "Invoice", invoice.id, {
    amount: centsToDecimalString(paymentCents),
    method: details.method.trim(),
    reference: details.reference.trim(),
    receivedOn: receivedOn.toISOString(),
  });
  await restoreIfPolicyAllows(invoice.id);
}

export async function refundInvoice(actor: Actor, invoiceId: string, approverEmail: string) {
  if (!allows(actor.accessRole, "payments.refund")) throw new Error("You do not have permission to refund a payment");
  const approver = await db.user.findFirst({ where: { email: approverEmail.trim().toLowerCase(), status: "ACTIVE" } });
  if (!approver || approver.id === actor.id || !allows(approver.accessRole, "payments.refund")) {
    throw new Error("A second administrator with refund permission must approve this refund");
  }
  const invoice = await db.invoice.findUnique({
    where: { id: invoiceId },
    include: { payments: { where: { status: "SUCCEEDED" }, orderBy: { createdAt: "desc" } } },
  });
  if (!invoice) throw new Error("Invoice not found");
  if (!canTransitionInvoice(invoice.status, "REFUNDED")) throw new Error("Only a paid invoice can be refunded");
  const payment = invoice.payments[0];
  if (!payment) throw new Error("This invoice has no successful payment to refund");
  let stripeRefundId: string | undefined;
  if (payment.stripePaymentIntentId) {
    const stripe = getStripe();
    if (!stripe) {
      throw new Error("This payment was collected by Stripe, but STRIPE_SECRET_KEY is not configured, so the refund cannot be sent");
    }
    const refund = await stripe.refunds.create({ payment_intent: payment.stripePaymentIntentId });
    stripeRefundId = refund.id;
  }
  await db.$transaction(async (tx) => {
    await tx.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED" } });
    await tx.invoice.update({ where: { id: invoice.id }, data: { status: "REFUNDED" } });
    await tx.refund.create({
      data: {
        organizationId: invoice.organizationId,
        paymentId: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        status: "SUCCEEDED",
        stripeRefundId,
        reason: "Invoice refund",
      },
    });
  });
  await audit(actor.id, "invoice.refund", "Invoice", invoice.id, { processor: payment.stripePaymentIntentId ? "stripe" : "manual", approverId: approver.id });
}

async function loadPayableInvoice(actor: Actor, invoiceId: string) {
  const invoice = await db.invoice.findUnique({ where: { id: invoiceId }, include: { payments: true } });
  if (!invoice || !canViewOrgFinance(actor, invoice.organizationId)) throw new Error("Invoice not found");
  if (actor.role === "CLIENT") assertCan(actor, "billing:pay");
  else assertCan(actor, "invoices:write");
  return invoice;
}

export async function startInvoiceCheckout(actor: Actor, invoiceId: string) {
  const stripe = getStripe();
  if (!stripe || !stripeStatus().webhooks) {
    throw new Error("Card checkout is unavailable until STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are set. Record a manual payment in the meantime");
  }
  const invoice = await loadPayableInvoice(actor, invoiceId);
  const totalCents = moneyToCents(invoice.total.toString());
  const balance = totalCents - paidCentsFromPayments(invoice.payments);
  if (!isCollectible(invoice.status)) throw new Error("Only issued or overdue invoices can be paid online");
  if (balance <= 0) throw new Error("This invoice has no outstanding balance");
  const origin = process.env.APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    client_reference_id: invoice.id,
    success_url: `${origin}/portal/invoices/${invoice.id}?notice=${encodeURIComponent("Stripe accepted the checkout. The invoice is marked paid after the verified webhook arrives.")}`,
    cancel_url: `${origin}/portal/invoices/${invoice.id}?error=${encodeURIComponent("Checkout was cancelled")}`,
    metadata: { invoiceId: invoice.id, organizationId: invoice.organizationId },
    payment_intent_data: { metadata: { invoiceId: invoice.id, organizationId: invoice.organizationId } },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: invoice.currency,
          unit_amount: balance,
          product_data: { name: `Invoice ${invoice.number}` },
        },
      },
    ],
  });
  await db.payment.create({
    data: {
      organizationId: invoice.organizationId,
      invoiceId: invoice.id,
      amount: centsToDecimalString(balance),
      status: "PENDING",
      stripeCheckoutSessionId: session.id,
    },
  });
  if (!session.url) throw new Error("Stripe did not return a checkout URL");
  return session.url;
}

export async function startSubscriptionCheckout(actor: Actor, planId: string, interval: "MONTHLY" | "ANNUAL" = "MONTHLY") {
  if (actor.role !== "CLIENT") assertCan(actor, "subscriptions:write");
  else assertCan(actor, "billing:pay");
  const stripe = getStripe();
  if (!stripe || !stripeStatus().webhooks) {
    throw new Error("Subscription checkout is unavailable until STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are set");
  }
  const plan = await db.plan.findUnique({ where: { id: planId } });
  if (!plan) throw new Error("Plan not found");
  const priceId = interval === "ANNUAL" ? plan.stripeAnnualPriceId : plan.stripePriceId;
  if (!priceId) throw new Error(interval === "ANNUAL" ? "This plan has no Stripe yearly price id. Add stripeAnnualPriceId before yearly checkout." : "This plan has no Stripe monthly price id. Add stripePriceId before monthly checkout.");
  const origin = process.env.APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    success_url: `${origin}/portal/subscriptions?notice=${encodeURIComponent("Stripe accepted the subscription checkout. Status updates when the webhook is verified.")}`,
    cancel_url: `${origin}/portal/subscriptions?error=${encodeURIComponent("Checkout was cancelled")}`,
    metadata: { organizationId: actor.organizationId, planId: plan.id, interval },
    subscription_data: { metadata: { organizationId: actor.organizationId, planId: plan.id, interval } },
    line_items: [{ price: priceId, quantity: 1 }],
  });
  if (!session.url) throw new Error("Stripe did not return a checkout URL");
  return session.url;
}

export async function changePlan(actor: Actor, subscriptionId: string, planId: string, mode: "renewal" | "immediate" = "renewal") {
  assertCan(actor, "subscriptions:write");
  const subscription = await db.subscription.findUnique({ where: { id: subscriptionId }, include: { items: true } });
  const plan = await db.plan.findUnique({ where: { id: planId } });
  if (!subscription || !plan) throw new Error("Subscription or plan not found");
  if (plan.visibility === "ARCHIVED") throw new Error("An archived plan cannot be selected");
  if (mode === "renewal") {
    await db.subscription.update({
      where: { id: subscription.id },
      data: { pendingPlanId: plan.id, pendingInterval: subscription.billingInterval },
    });
    await audit(actor.id, "subscription.plan_scheduled", "Subscription", subscription.id, { planId: plan.id, applies: "renewal" });
    return;
  }
  const unit = subscription.billingInterval === "ANNUAL" ? plan.priceAnnual : plan.priceMonthly;
  if (!unit) throw new Error("The selected plan has no price for this billing interval");
  let billedInStripe = false;
  if (subscription.stripeSubscriptionId) {
    const stripe = getStripe();
    if (!stripe) throw new Error("This subscription is billed in Stripe, but STRIPE_SECRET_KEY is not configured");
    const stripePriceId = subscription.billingInterval === "ANNUAL" ? plan.stripeAnnualPriceId : plan.stripePriceId;
    if (!stripePriceId) throw new Error("The selected plan has no Stripe price id for this billing interval");
    const remote = await stripe.subscriptions.retrieve(subscription.stripeSubscriptionId);
    const itemId = remote.items.data[0]?.id;
    if (!itemId) throw new Error("Stripe subscription has no billable item");
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      items: [{ id: itemId, price: stripePriceId }],
      proration_behavior: "create_prorations",
    });
    billedInStripe = true;
  }
  await db.$transaction(async (tx) => {
    await tx.subscription.update({
      where: { id: subscription.id },
      data: { planId: plan.id, pendingPlanId: null, pendingInterval: null },
    });
    const item = subscription.items[0];
    if (item) await tx.subscriptionItem.update({ where: { id: item.id }, data: { planId: plan.id, unitAmount: unit } });
    else await tx.subscriptionItem.create({ data: { subscriptionId: subscription.id, planId: plan.id, quantity: 1, unitAmount: unit } });
  });
  await audit(actor.id, "subscription.price_migrated", "Subscription", subscription.id, { planId: plan.id, billedInStripe, unitAmount: unit.toString() });
}

export async function openBillingPortal(actor: Actor) {
  assertCan(actor, "billing:pay");
  const stripe = getStripe();
  const subscription = await db.subscription.findFirst({
    where: { organizationId: actor.organizationId, stripeCustomerId: { not: null } },
    orderBy: { createdAt: "desc" },
  });
  if (!stripe || !subscription?.stripeCustomerId) {
    throw new Error("The Stripe billing portal is unavailable. Set STRIPE_SECRET_KEY and a Stripe customer id on the subscription");
  }
  const origin = process.env.APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripeCustomerId,
    return_url: `${origin}/portal/subscriptions`,
  });
  return session.url;
}

export async function applyStripeEvent(event: {
  id?: string;
  type: string;
  data: {
    object: {
      id?: string;
      mode?: string | null;
      payment_status?: string | null;
      amount_total?: number | null;
      payment_intent?: string | { id: string } | null;
      customer?: string | { id: string } | null;
      subscription?: string | { id: string } | null;
      metadata?: Record<string, string> | null;
      status?: string;
      current_period_end?: number;
    };
  };
}) {
  if (event.id) {
    const recorded = await db.paymentWebhookEvent.findUnique({ where: { stripeEventId: event.id } });
    if (recorded?.status === "PROCESSED") return { applied: false, reason: "already-processed" };
    if (!recorded) {
      await db.paymentWebhookEvent.create({
        data: { stripeEventId: event.id, type: event.type, status: "RECEIVED" },
      });
    }
  }
  try {
    const result = await handleStripeEvent(event);
    if (event.id) {
      await db.paymentWebhookEvent.update({
        where: { stripeEventId: event.id },
        data: { status: "PROCESSED", processedAt: new Date(), detail: "reason" in result && result.reason ? String(result.reason).slice(0, 180) : null },
      });
    }
    return result;
  } catch (error) {
    if (event.id) {
      await db.paymentWebhookEvent.update({
        where: { stripeEventId: event.id },
        data: { status: "FAILED", detail: error instanceof Error ? error.message.slice(0, 180) : "failed" },
      }).catch(() => undefined);
    }
    throw error;
  }
}

async function recordVerifiedPayment(input: {
  invoiceId: string;
  organizationId: string;
  amountCents: number;
  paymentIntentId: string | null;
  checkoutSessionId?: string | null;
}) {
  const invoice = await db.invoice.findUnique({ where: { id: input.invoiceId }, include: { payments: true } });
  if (!invoice || invoice.organizationId !== input.organizationId) throw new Error("Invoice for this payment was not found");
  const existing = input.paymentIntentId
    ? invoice.payments.find((payment) => payment.stripePaymentIntentId === input.paymentIntentId)
    : undefined;
  if (existing?.status === "SUCCEEDED") return { applied: false as const, reason: "already-processed" };
  const totalCents = moneyToCents(invoice.total.toString());
  const already = paidCentsFromPayments(invoice.payments.filter((payment) => payment.id !== existing?.id && payment.status === "SUCCEEDED"));
  if (input.amountCents !== totalCents - already) {
    await audit(null, "stripe.amount_mismatch", "Invoice", invoice.id, { amountCents: input.amountCents });
    return { applied: false as const, reason: "amount-mismatch" };
  }
  const next = applyPayment({ status: invoice.status, totalCents, paidCents: already, paymentCents: input.amountCents });
  await db.$transaction(async (tx) => {
    const payment = existing
      ? await tx.payment.update({ where: { id: existing.id }, data: { status: "SUCCEEDED" } })
      : await tx.payment.create({
          data: {
            organizationId: invoice.organizationId,
            invoiceId: invoice.id,
            amount: centsToDecimalString(input.amountCents),
            status: "SUCCEEDED",
            stripePaymentIntentId: input.paymentIntentId,
            stripeCheckoutSessionId: input.checkoutSessionId || null,
          },
        });
    const allocation = await tx.paymentAllocation.findFirst({ where: { paymentId: payment.id, invoiceId: invoice.id } });
    if (!allocation) {
      await tx.paymentAllocation.create({
        data: { paymentId: payment.id, invoiceId: invoice.id, amount: centsToDecimalString(input.amountCents) },
      });
    }
    await tx.invoice.update({ where: { id: invoice.id }, data: { status: next.status } });
  });
  if (next.status === "PAID" || next.status === "PARTIALLY_PAID") await restoreIfPolicyAllows(invoice.id);
  return { applied: true as const };
}

async function applyVerifiedSubscriptionCheckout(interpreted: {
  checkoutSessionId: string;
  organizationId: string;
  planId: string;
  localSubscriptionId: string | null;
  interval: "MONTHLY" | "ANNUAL";
  amountCents: number;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string;
}) {
  const plan = await db.plan.findUnique({ where: { id: interpreted.planId } });
  if (!plan || plan.visibility === "ARCHIVED") return { applied: false as const, reason: "plan-not-found" };
  const unit = interpreted.interval === "ANNUAL" ? plan.priceAnnual : plan.priceMonthly;
  if (!unit) return { applied: false as const, reason: "missing-interval-price" };
  if (moneyToCents(unit.toString()) !== interpreted.amountCents) {
    await audit(null, "stripe.amount_mismatch", "Plan", plan.id, { amountCents: interpreted.amountCents, interval: interpreted.interval });
    return { applied: false as const, reason: "amount-mismatch" };
  }
  const byStripe = await db.subscription.findUnique({ where: { stripeSubscriptionId: interpreted.stripeSubscriptionId } });
  const byLocal = interpreted.localSubscriptionId
    ? await db.subscription.findFirst({ where: { id: interpreted.localSubscriptionId, organizationId: interpreted.organizationId } })
    : null;
  if (byStripe && byLocal && byStripe.id !== byLocal.id) {
    await audit(null, "stripe.duplicate_subscription", "Organization", interpreted.organizationId);
    return { applied: false as const, reason: "duplicate-subscription" };
  }
  let existing = byStripe ?? byLocal;
  if (!existing) {
    existing = await db.subscription.findFirst({
      where: {
        organizationId: interpreted.organizationId,
        OR: [
          { status: { in: ["TRIALING", "PAST_DUE", "INCOMPLETE"] } },
          { trialStartedAt: { not: null }, convertedAt: null },
        ],
      },
      orderBy: { createdAt: "desc" },
    });
  }
  if (!existing) {
    existing = await db.subscription.findFirst({
      where: { organizationId: interpreted.organizationId, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
    });
  }
  const action = conversionTarget(existing, interpreted.stripeSubscriptionId);
  if (action === "already-processed") return { applied: false as const, reason: "already-processed" };
  if (action === "reject-duplicate" || (!existing && action !== "create")) {
    await audit(null, "stripe.duplicate_subscription", "Organization", interpreted.organizationId);
    return { applied: false as const, reason: "duplicate-subscription" };
  }
  const priorPayment = await db.payment.findUnique({ where: { stripeCheckoutSessionId: interpreted.checkoutSessionId } });
  if (priorPayment?.status === "SUCCEEDED") return { applied: false as const, reason: "already-processed" };
  const now = new Date();
  const periodEnd = new Date(now.getTime() + (interpreted.interval === "ANNUAL" ? 365 : 30) * 24 * 60 * 60 * 1000);
  const latest = await db.invoice.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
  const number = nextInvoiceNumber(latest?.number ?? null);
  const wasTrial = Boolean(existing?.trialStartedAt);
  const subscriptionId = await db.$transaction(async (tx) => {
    const row = existing
      ? await tx.subscription.update({
          where: { id: existing.id },
          data: {
            planId: plan.id,
            status: "ACTIVE",
            billingInterval: interpreted.interval,
            stripeCustomerId: interpreted.stripeCustomerId,
            stripeSubscriptionId: interpreted.stripeSubscriptionId,
            currentPeriodEnd: periodEnd,
            convertedAt: wasTrial ? now : existing.convertedAt,
            canceledAt: null,
          },
        })
      : await tx.subscription.create({
          data: {
            organizationId: interpreted.organizationId,
            planId: plan.id,
            status: "ACTIVE",
            billingInterval: interpreted.interval,
            stripeCustomerId: interpreted.stripeCustomerId,
            stripeSubscriptionId: interpreted.stripeSubscriptionId,
            currentPeriodEnd: periodEnd,
          },
        });
    await tx.subscriptionItem.deleteMany({ where: { subscriptionId: row.id } });
    await tx.subscriptionItem.create({ data: { subscriptionId: row.id, planId: plan.id, quantity: 1, unitAmount: unit } });
    if (wasTrial) {
      await tx.trialGrant.updateMany({ where: { subscriptionId: row.id }, data: { convertedAt: now } });
      await recordTrialEvent(tx, { organizationId: row.organizationId, subscriptionId: row.id, kind: "CONVERTED", detail: interpreted.interval });
    }
    await tx.organization.update({ where: { id: row.organizationId }, data: { status: "ACTIVE" } });
    if (interpreted.stripeCustomerId) {
      await tx.stripeCustomerMapping.upsert({
        where: { organizationId: row.organizationId },
        update: { stripeCustomerId: interpreted.stripeCustomerId },
        create: { organizationId: row.organizationId, stripeCustomerId: interpreted.stripeCustomerId },
      });
    }
    const invoice = await tx.invoice.create({
      data: {
        organizationId: row.organizationId,
        number,
        status: "PAID",
        currency: plan.currency,
        subtotal: unit,
        tax: 0,
        total: unit,
        purpose: "SUBSCRIPTION",
        subscriptionId: row.id,
        lines: { create: { description: `${plan.name} subscription`, quantity: 1, unitAmount: unit } },
      },
    });
    const payment = await tx.payment.create({
      data: {
        organizationId: row.organizationId,
        invoiceId: invoice.id,
        amount: unit,
        currency: plan.currency,
        status: "SUCCEEDED",
        method: "stripe",
        stripeCheckoutSessionId: interpreted.checkoutSessionId,
      },
    });
    await tx.paymentAllocation.create({ data: { paymentId: payment.id, invoiceId: invoice.id, amount: unit } });
    return row.id;
  });
  if (wasTrial) {
    await queueNotice({
      organizationId: interpreted.organizationId,
      kind: "TRIAL_CONVERTED",
      referenceType: "Subscription",
      referenceId: subscriptionId,
      period: `${plan.slug}:${interpreted.interval}`,
      title: "Trial converted",
      body: "Stripe confirmed the subscription payment. The existing trial subscription is now active.",
      href: "/portal/subscriptions",
    });
  }
  await audit(null, "stripe.subscription_started", "Subscription", subscriptionId);
  return { applied: true as const };
}

async function handleStripeEvent(event: {
  type: string;
  data: {
    object: {
      id?: string;
      mode?: string | null;
      payment_status?: string | null;
      amount_total?: number | null;
      payment_intent?: string | { id: string } | null;
      customer?: string | { id: string } | null;
      subscription?: string | { id: string } | null;
      metadata?: Record<string, string> | null;
      status?: string;
      current_period_end?: number;
    };
  };
}) {
  if (event.type === "checkout.session.completed") {
    const interpreted = interpretCheckout({
      id: event.data.object.id || "",
      mode: event.data.object.mode ?? null,
      payment_status: event.data.object.payment_status ?? null,
      amount_total: event.data.object.amount_total ?? null,
      payment_intent: event.data.object.payment_intent ?? null,
      customer: event.data.object.customer ?? null,
      subscription: event.data.object.subscription ?? null,
      metadata: event.data.object.metadata ?? null,
    });
    if (interpreted.kind === "ignore") return { applied: false };
    if (interpreted.kind === "reject") {
      await audit(null, "stripe.reject", "Payment", undefined, { reason: interpreted.reason });
      return { applied: false, reason: interpreted.reason };
    }
    if (interpreted.kind === "invoice") {
      const existing = await db.payment.findUnique({ where: { stripeCheckoutSessionId: interpreted.checkoutSessionId } });
      if (existing?.status === "SUCCEEDED") return { applied: false, reason: "already-processed" };
      const invoice = await db.invoice.findUnique({ where: { id: interpreted.invoiceId }, include: { payments: true } });
      if (!invoice || invoice.organizationId !== interpreted.organizationId) {
        throw new Error("Invoice for this checkout session was not found");
      }
      const totalCents = moneyToCents(invoice.total.toString());
      const already = paidCentsFromPayments(invoice.payments.filter((payment) => payment.stripeCheckoutSessionId !== interpreted.checkoutSessionId));
      if (interpreted.amountCents !== totalCents - already) {
        await audit(null, "stripe.amount_mismatch", "Invoice", invoice.id, { amountCents: interpreted.amountCents });
        return { applied: false, reason: "amount-mismatch" };
      }
      const next = applyPayment({
        status: invoice.status,
        totalCents,
        paidCents: already,
        paymentCents: interpreted.amountCents,
      });
      await db.$transaction(async (tx) => {
        const payment = existing
          ? await tx.payment.update({
              where: { id: existing.id },
              data: { status: "SUCCEEDED", stripePaymentIntentId: interpreted.paymentIntentId },
            })
          : await tx.payment.create({
              data: {
                organizationId: invoice.organizationId,
                invoiceId: invoice.id,
                amount: centsToDecimalString(interpreted.amountCents),
                status: "SUCCEEDED",
                stripePaymentIntentId: interpreted.paymentIntentId,
                stripeCheckoutSessionId: interpreted.checkoutSessionId,
              },
            });
        const allocation = await tx.paymentAllocation.findFirst({ where: { paymentId: payment.id, invoiceId: invoice.id } });
        if (!allocation) {
          await tx.paymentAllocation.create({
            data: {
              paymentId: payment.id,
              invoiceId: invoice.id,
              amount: centsToDecimalString(interpreted.amountCents),
            },
          });
        }
        await tx.invoice.update({ where: { id: invoice.id }, data: { status: next.status } });
      });
      await audit(null, "stripe.invoice_paid", "Invoice", invoice.id);
      return { applied: true };
    }
    return applyVerifiedSubscriptionCheckout(interpreted);
  }

  if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const subscriptionId = event.data.object.id;
    if (!subscriptionId) return { applied: false };
    const status = mapStripeSubscriptionStatus(event.type === "customer.subscription.deleted" ? "canceled" : event.data.object.status || "");
    const currentPeriodEnd = event.data.object.current_period_end ? new Date(event.data.object.current_period_end * 1000) : undefined;
    const existing = await db.subscription.findMany({ where: { stripeSubscriptionId: subscriptionId } });
    await db.subscription.updateMany({
      where: { stripeSubscriptionId: subscriptionId },
      data: { status, currentPeriodEnd },
    });
    for (const row of existing) {
      const cancelled = (event.type === "customer.subscription.deleted" || status === "CANCELED") && row.status !== "CANCELED";
      const renewed = status === "ACTIVE" && currentPeriodEnd && row.currentPeriodEnd && currentPeriodEnd.getTime() > row.currentPeriodEnd.getTime();
      if (cancelled && row.trialStartedAt) {
        await recordTrialEvent(db, { organizationId: row.organizationId, subscriptionId: row.id, kind: "CANCELLED", detail: "stripe" });
      }
      if (!cancelled && !renewed) continue;
      const period = cancelled ? "cancelled" : currentPeriodEnd?.toISOString().slice(0, 10) ?? "renewed";
      await queueNotice({
        organizationId: row.organizationId,
        kind: cancelled ? "SUBSCRIPTION_CANCELLATION" : "SUBSCRIPTION_RENEWAL",
        referenceType: "Subscription",
        referenceId: row.id,
        period,
        title: cancelled ? "Subscription cancelled" : "Subscription renewed",
        body: cancelled
          ? "The subscription is cancelled. Billing records stay on the account."
          : `The subscription period now ends on ${period}.`,
        href: "/portal/subscriptions",
      });
    }
    return { applied: true };
  }

  if (event.type === "charge.refunded") {
    const paymentIntent = event.data.object.payment_intent;
    const paymentIntentId = typeof paymentIntent === "string" ? paymentIntent : paymentIntent?.id;
    if (!paymentIntentId) return { applied: false };
    const payment = await db.payment.findUnique({ where: { stripePaymentIntentId: paymentIntentId }, include: { invoice: true } });
    if (!payment || payment.status === "REFUNDED") return { applied: false };
    await db.$transaction(async (tx) => {
      await tx.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED" } });
      if (payment.invoice && moneyToCents(payment.amount.toString()) === moneyToCents(payment.invoice.total.toString())) {
        await tx.invoice.update({ where: { id: payment.invoice.id }, data: { status: "REFUNDED" } });
      }
      const existingRefund = await tx.refund.findFirst({ where: { paymentId: payment.id, status: "SUCCEEDED" } });
      if (!existingRefund) {
        await tx.refund.create({
          data: {
            organizationId: payment.organizationId,
            paymentId: payment.id,
            amount: payment.amount,
            currency: payment.currency,
            status: "SUCCEEDED",
            reason: "Stripe charge.refunded",
          },
        });
      }
    });
    await audit(null, "stripe.refunded", "Payment", payment.id);
    return { applied: true };
  }

  if (event.type === "refund.updated" && event.data.object.status === "succeeded") {
    return handleStripeEvent({ ...event, type: "charge.refunded" });
  }

  if (event.type === "payment_intent.payment_failed" || event.type === "invoice.payment_failed") {
    const intent = event.data.object.payment_intent;
    const intentId = event.type.startsWith("payment_intent") ? event.data.object.id : typeof intent === "string" ? intent : intent?.id;
    if (intentId) {
      const pending = await db.payment.findMany({ where: { stripePaymentIntentId: intentId, status: "PENDING" } });
      if (pending.length) {
        await db.payment.updateMany({ where: { id: { in: pending.map((payment) => payment.id) } }, data: { status: "FAILED" } });
        for (const payment of pending) {
          await queueNotice({
            organizationId: payment.organizationId,
            kind: "PAYMENT_FAILED",
            referenceType: "Payment",
            referenceId: payment.id,
            period: "failed",
            title: "Payment failed",
            body: "The payment provider reported that this payment did not succeed. The invoice balance is unchanged.",
            href: payment.invoiceId ? `/portal/invoices/${payment.invoiceId}` : "/portal/invoices",
          });
        }
      }
    }
    return { applied: true };
  }

  if (event.type === "payment_intent.succeeded" || event.type === "invoice.paid" || event.type === "invoice.payment_succeeded") {
    const payload = event.data.object as typeof event.data.object & { amount?: number | null; amount_received?: number | null; amount_paid?: number | null };
    const invoiceId = payload.metadata?.invoiceId;
    const organizationId = payload.metadata?.organizationId;
    const amount = payload.amount_received ?? payload.amount_paid ?? payload.amount_total ?? payload.amount;
    const intent = payload.payment_intent;
    const paymentIntentId = event.type === "payment_intent.succeeded" ? payload.id ?? null : typeof intent === "string" ? intent : intent?.id ?? null;
    if (!invoiceId || !organizationId || amount == null) return { applied: false, reason: "missing-invoice-metadata" };
    const recorded = await recordVerifiedPayment({ invoiceId, organizationId, amountCents: amount, paymentIntentId });
    if (recorded.applied) await audit(null, "stripe.invoice_paid", "Invoice", invoiceId);
    return recorded;
  }

  return { applied: false };
}

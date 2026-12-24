import { PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function SuperReportsPage() {
  const now = new Date();
  const [deliveries, failed, trialRegistrations, activeTrials, expiredTrials, conversions, monthly, annual, cancelled, failedPayments, subscriptionPayments] = await Promise.all([
    db.notificationDelivery.findMany({ include: { organization: true }, orderBy: { createdAt: "desc" }, take: 40 }),
    db.notificationDelivery.findMany({ where: { status: "FAILED" }, include: { organization: true }, orderBy: { createdAt: "desc" }, take: 40 }),
    db.trialGrant.count(),
    db.subscription.count({ where: { status: "TRIALING", OR: [{ trialEndsAt: null }, { trialEndsAt: { gt: now } }] } }),
    db.subscription.count({ where: { trialEndsAt: { lte: now }, convertedAt: null } }),
    db.subscription.count({ where: { convertedAt: { not: null } } }),
    db.subscription.count({ where: { status: "ACTIVE", billingInterval: "MONTHLY" } }),
    db.subscription.count({ where: { status: "ACTIVE", billingInterval: "ANNUAL" } }),
    db.subscription.count({ where: { status: "CANCELED" } }),
    db.payment.count({ where: { status: "FAILED" } }),
    db.payment.findMany({ where: { status: "SUCCEEDED", invoice: { purpose: "SUBSCRIPTION" } }, select: { amount: true, currency: true } }),
  ]);
  const revenue = new Map<string, number>();
  for (const payment of subscriptionPayments) {
    const currency = payment.currency.toUpperCase();
    revenue.set(currency, (revenue.get(currency) ?? 0) + moneyToCents(payment.amount.toString()));
  }
  return (
    <div>
      <PageTitle title="Reports" text="Notification history is stored per delivery. A retried job uses the same dedupe key and does not create a second email record." />
      <section className="card mb-4">
        <h2 className="font-bold">Subscriptions</h2>
        <ul className="mt-2 grid gap-2 text-sm md:grid-cols-2">
          <li>Trial registrations: {trialRegistrations}</li>
          <li>Active trials: {activeTrials}</li>
          <li>Trial expirations: {expiredTrials}</li>
          <li>Trial-to-paid conversions: {conversions}</li>
          <li>Active monthly subscriptions: {monthly}</li>
          <li>Active annual subscriptions: {annual}</li>
          <li>Cancelled subscriptions: {cancelled}</li>
          <li>Failed payments: {failedPayments}</li>
          <li>Subscription revenue: {revenue.size ? [...revenue.entries()].map(([currency, cents]) => formatMoney(cents, currency)).join(", ") : "None recorded"}</li>
        </ul>
      </section>
      <section className="card mb-4">
        <h2 className="font-bold">Failed delivery</h2>
        <ul className="mt-2 space-y-2 text-sm">{failed.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.organization?.name ?? "Platform"} · {item.kind} · {item.detail}</li>)}{failed.length === 0 ? <li>No failed deliveries.</li> : null}</ul>
      </section>
      <section className="card">
        <h2 className="font-bold">Recent notices</h2>
        <ul className="mt-2 space-y-2 text-sm">{deliveries.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.organization?.name ?? "Platform"} · {item.kind} · {item.channel} · <StatusPill value={item.status} /></li>)}</ul>
      </section>
    </div>
  );
}

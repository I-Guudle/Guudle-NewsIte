import { cancelSubscriptionAction } from "@/features/portal/actions";
import { billingPortalAction, subscribeAction } from "@/features/support/portal-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";
import { stripeStatus } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function PortalBilling({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const [subscriptions, plans, suspensions] = await Promise.all([
    db.subscription.findMany({ where: { organizationId: user.organizationId }, include: { plan: true, items: true }, orderBy: { createdAt: "desc" } }),
    db.plan.findMany({ orderBy: { priceMonthly: "asc" } }),
    db.serviceSuspension.findMany({ where: { organizationId: user.organizationId, status: "ACTIVE" } }),
  ]);
  const stripe = stripeStatus();
  return (
    <div>
      <PageTitle title="Subscriptions" text="Plan details for this organization. Card collection starts only after Stripe is configured and the plan has a Stripe price id. A cancellation request does not change the subscription until GUUDLE confirms it." />
      <Alerts {...alerts} />
      {!stripe.checkout || !stripe.webhooks ? (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">Stripe is not configured. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. Add a Stripe price id on each plan before checkout or the billing portal can run.</p>
      ) : null}
      <div className="space-y-3">
        {subscriptions.map((subscription) => (
          <article key={subscription.id} className="card">
            <div className="flex justify-between"><h2 className="font-bold">{subscription.plan.name}</h2><StatusPill value={suspensions.some((item) => item.subscriptionId === subscription.id || item.scope === "ORGANIZATION") ? "SUSPENDED" : subscription.status} /></div>
            {suspensions.some((item) => item.subscriptionId === subscription.id) ? <p className="mt-2 text-sm text-amber-800">This subscription is suspended. Invoices, payments, and support remain available.</p> : null}
            <p className="text-sm text-slate-600">{subscription.billingInterval === "ANNUAL" && subscription.plan.priceAnnual ? `${formatMoney(moneyToCents(subscription.plan.priceAnnual.toString()))} / year` : `${formatMoney(moneyToCents(subscription.plan.priceMonthly.toString()))} / month`} · renews {formatDate(subscription.currentPeriodEnd)}</p>
            <p className="mt-1 text-sm text-slate-600">Includes: {subscription.plan.entitlements.length ? subscription.plan.entitlements.join(", ") : "the published plan"}</p>
            {subscription.cancellationRequestedAt ? <p className="mt-2 text-sm">Cancellation requested {formatDate(subscription.cancellationRequestedAt)}. The plan stays in its current state until GUUDLE confirms it.</p> : null}
            {subscription.status === "TRIALING" || subscription.status === "ACTIVE" || subscription.status === "PAST_DUE" ? (
              subscription.cancellationRequestedAt ? null : (
                <form action={cancelSubscriptionAction} className="mt-3"><input type="hidden" name="subscriptionId" value={subscription.id} /><button className="btn-ghost" type="submit">Request cancellation</button></form>
              )
            ) : null}
          </article>
        ))}
      </div>
      <form action={billingPortalAction} className="mt-4"><button className="btn-ghost" type="submit">Open Stripe billing portal</button></form>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {plans.map((plan) => (
          <form key={plan.id} action={subscribeAction} className="card">
            <input type="hidden" name="planId" value={plan.id} />
            <h3 className="font-bold">{plan.name}</h3>
            <p className="text-sm">{formatMoney(moneyToCents(plan.priceMonthly.toString()))} / month{plan.priceAnnual ? ` · ${formatMoney(moneyToCents(plan.priceAnnual.toString()))} / year` : ""}</p>
            <label className="mt-2 block text-xs text-slate-500"><span className="label">Billing period</span>
              <select className="field" name="interval" defaultValue="MONTHLY">
                <option value="MONTHLY">Monthly</option>
                {plan.priceAnnual ? <option value="ANNUAL">Yearly</option> : null}
              </select>
            </label>
            <p className="mt-2 text-xs text-slate-500">{plan.stripePriceId ? "Monthly Stripe price id is set." : "Missing monthly Stripe price id."} {plan.stripeAnnualPriceId ? "Yearly Stripe price id is set." : "Missing yearly Stripe price id."}</p>
            <button className="btn-primary mt-3" type="submit">Subscribe</button>
          </form>
        ))}
      </div>
    </div>
  );
}

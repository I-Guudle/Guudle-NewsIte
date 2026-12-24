import { changePlanAction } from "@/features/clients/admin-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { can, moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";
import { stripeStatus } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function SubscriptionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const alerts = await readAlerts(searchParams);
  const [subscriptions, plans] = await Promise.all([
    db.subscription.findMany({ include: { organization: true, plan: true, pendingPlan: true, items: true }, orderBy: { updatedAt: "desc" } }),
    db.plan.findMany({ orderBy: { priceMonthly: "asc" } }),
  ]);
  const stripe = stripeStatus();
  return (
    <div>
      <PageTitle title="Subscriptions" text="Plan changes are saved in PostgreSQL. A Stripe subscription is updated only when both the secret key and a Stripe price id exist." />
      <Alerts {...alerts} />
      {!stripe.checkout ? <p className="mb-4 text-sm text-amber-800">STRIPE_SECRET_KEY is not set. Local plan changes will not bill the customer.</p> : null}
      <div className="space-y-3">
        {subscriptions.map((subscription) => (
          <article key={subscription.id} className="card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">{subscription.organization.name}</h2>
                <p className="text-sm text-slate-600">{subscription.plan.name} · {subscription.items[0] ? `${formatMoney(moneyToCents(subscription.items[0].unitAmount.toString()))} contracted / ${subscription.billingInterval === "ANNUAL" ? "year" : "month"}` : `${formatMoney(moneyToCents(subscription.plan.priceMonthly.toString()))} catalog / month`} · renews {formatDate(subscription.currentPeriodEnd)}</p>
                {subscription.pendingPlan ? <p className="text-sm text-slate-600">Catalog change to {subscription.pendingPlan.name} is scheduled for renewal. The contracted amount stays in place until then.</p> : null}
                <p className="text-sm text-slate-600">Entitlements: {subscription.plan.entitlements.length ? subscription.plan.entitlements.join(", ") : "none recorded"}{subscription.plan.trialDays ? ` · trial ${subscription.plan.trialDays} days` : ""}{subscription.graceUntil ? ` · grace until ${formatDate(subscription.graceUntil)}` : ""}{subscription.canceledAt ? ` · canceled ${formatDate(subscription.canceledAt)}` : ""}</p>
              </div>
              <StatusPill value={subscription.status} />
            </div>
            {can(user.role, "subscriptions:write") ? (
              <form action={changePlanAction} className="mt-3 flex flex-wrap items-end gap-2">
                <input type="hidden" name="subscriptionId" value={subscription.id} />
                <label><span className="label">Plan</span>
                  <select className="field" name="planId" defaultValue={subscription.planId}>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select>
                </label>
                <label><span className="label">Price change</span>
                  <select className="field" name="mode" defaultValue="renewal"><option value="renewal">At renewal</option><option value="immediate">Apply catalog price now</option></select>
                </label>
                <button className="btn-ghost" type="submit">Change plan</button>
              </form>
            ) : null}
            <p className="mt-2 text-xs text-slate-500">{subscription.stripeSubscriptionId ? `Stripe subscription ${subscription.stripeSubscriptionId}` : "No Stripe subscription id is stored."}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

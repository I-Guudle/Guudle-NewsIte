import { convertTrialAction } from "@/features/trials/actions";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function UpgradePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const [plans, subscription] = await Promise.all([
    db.plan.findMany({ where: { visibility: "PUBLISHED" }, orderBy: { priceMonthly: "asc" } }),
    db.subscription.findFirst({ where: { organizationId: user.organizationId }, include: { plan: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <div>
      <PageTitle title="Upgrade" text="Choose a published monthly or yearly plan. Stripe Checkout opens when that plan has a price id. The trial stays unchanged until a verified Stripe webhook confirms payment." />
      <Alerts {...alerts} />
      {subscription ? <p className="mb-4 text-sm text-slate-600">Current subscription: {subscription.plan.name} · {subscription.status}</p> : null}
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className="card text-sm">
            <h2 className="text-lg font-bold">{plan.name}</h2>
            <p className="mt-2">{formatMoney(moneyToCents(plan.priceMonthly.toString()), plan.currency.toUpperCase())} / month</p>
            {plan.priceAnnual ? <p>{formatMoney(moneyToCents(plan.priceAnnual.toString()), plan.currency.toUpperCase())} / year</p> : null}
            <p className="mt-2 text-slate-600">{plan.entitlements.filter((item) => item !== "support").join(", ") || "No application entitlements recorded."}</p>
            <form action={convertTrialAction} className="mt-4 space-y-2">
              <input type="hidden" name="planSlug" value={plan.slug} />
              <button className="btn-primary w-full" name="interval" value="MONTHLY" type="submit">Upgrade monthly</button>
              {plan.priceAnnual ? <button className="btn-navy w-full" name="interval" value="ANNUAL" type="submit">Upgrade yearly</button> : null}
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}

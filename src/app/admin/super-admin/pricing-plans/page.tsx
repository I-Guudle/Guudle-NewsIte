import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function PricingPlansPage() {
  const plans = await db.plan.findMany({ orderBy: { priceMonthly: "asc" } });
  return (
    <div>
      <PageTitle title="Pricing plans" text="Catalog prices are stored on each plan. Changing a catalog price does not rewrite an active subscription item." />
      <ul className="space-y-2 text-sm">{plans.map((plan) => <li key={plan.id} className="card">{plan.name} · {plan.visibility} · {plan.currency.toUpperCase()} · {formatMoney(moneyToCents(plan.priceMonthly.toString()), plan.currency.toUpperCase())} / month{plan.priceAnnual ? ` · ${formatMoney(moneyToCents(plan.priceAnnual.toString()), plan.currency.toUpperCase())} / year` : ""} · trial {plan.trialDays} days · {plan.entitlements.join(", ") || "no entitlements"}</li>)}</ul>
      <Link className="btn-ghost mt-4 inline-flex" href="/admin/plans">Edit plans</Link>
    </div>
  );
}

import Link from "next/link";
import { PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function SuperSubscriptionsPage() {
  const subscriptions = await db.subscription.findMany({ include: { organization: true, plan: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <PageTitle title="Subscriptions" text="Recurring software subscriptions. Project invoices are not listed here." />
      <ul className="space-y-2 text-sm">{subscriptions.map((item) => <li key={item.id} className="card flex justify-between"><span>{item.organization.name} · {item.plan.name} · renews {formatDate(item.currentPeriodEnd)}</span><StatusPill value={item.status} /></li>)}{subscriptions.length === 0 ? <li>No subscriptions.</li> : null}</ul>
      <Link className="btn-ghost mt-4 inline-flex" href="/admin/subscriptions">Open subscription administration</Link>
    </div>
  );
}

import { PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function SuspensionsPage() {
  const rows = await db.serviceSuspension.findMany({ include: { organization: true, subscription: { include: { plan: true } } }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <div>
      <PageTitle title="Suspensions" text="Temporary suspension is scoped to a subscription unless the billing policy explicitly uses organization scope. It does not terminate the client." />
      <ul className="space-y-2 text-sm">{rows.map((row) => <li key={row.id} className="card">{formatDate(row.createdAt)} · {row.organization.name} · {row.subscription?.plan.name ?? row.scope} · <StatusPill value={row.status} /> · {row.reason}</li>)}{rows.length === 0 ? <li>No suspension events.</li> : null}</ul>
    </div>
  );
}

import Link from "next/link";
import { PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SuperCustomProjectsPage() {
  const rows = await db.commercialOpportunity.findMany({ where: { kind: "CUSTOM_PROJECT" }, include: { organization: true }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <div>
      <PageTitle title="Custom projects" text="A request is not a project and does not start delivery." />
      <ul className="space-y-2 text-sm">{rows.map((row) => <li key={row.id} className="card"><Link className="text-aqua" href={`/admin/opportunities/${row.id}`}>{row.title}</Link> · {row.organization?.name ?? row.companyName} · <StatusPill value={row.status} /></li>)}{rows.length === 0 ? <li>No custom project requests.</li> : null}</ul>
    </div>
  );
}

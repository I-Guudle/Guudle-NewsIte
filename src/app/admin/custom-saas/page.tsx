import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function CustomSaasAdminPage() {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  if (!can(user.role, "clients:write", user.accessRole)) notFound();
  const rows = await db.commercialOpportunity.findMany({ where: { kind: "CUSTOM_SAAS" }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <div>
      <PageTitle title="Custom SaaS" text="Bespoke application requests stay separate from recurring subscriptions." />
      <ul className="space-y-2 text-sm">{rows.map((row) => <li key={row.id} className="card"><Link className="text-aqua" href={`/admin/opportunities/${row.id}`}>{row.title}</Link> · {row.companyName} · <StatusPill value={row.status} /></li>)}{rows.length === 0 ? <li>No requests.</li> : null}</ul>
    </div>
  );
}
